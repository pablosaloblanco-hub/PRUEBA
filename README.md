# GTA 6 Español (@gta6espa) · sistema de agentes

Un solo sistema de agentes de Claude Code (`CLAUDE.md` y `.claude/`) lleva todo, en dos áreas:

| Área | De qué se encarga | Dónde |
|---|---|---|
| **Redes sociales** | Publicaciones, Reels, historias y guías de Instagram, TikTok y YouTube | `gta6espa/`, `contenido/`, `config/`, `docs/` |
| **Web y app** | Atlas de Leonida (web) y app Android | `web/` y `android/` |

Las normas comunes están en **[`COORDINACION.md`](COORDINACION.md)**: qué carpeta es de cada área, cómo pasan los datos de una a otra y qué no se puede hacer nunca.

> Cuenta fan no oficial. Sin relación con Rockstar Games ni Take-Two Interactive. Este repositorio es público y no contiene imágenes ni vídeos de Rockstar.

## Redes sociales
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
| `/atlas <tema>` | Añadir o corregir fichas del Atlas de Leonida |
| `/desplegar <web\|app> [destino]` | Desplegar la web o preparar la app, con permiso de Pablo |

```
CLAUDE.md                 instrucciones del director (la sesión principal)
.claude/agents/           agentes: estratega, investigador, redactor, disenador,
                          editor-video, revisor, publicador, analista, coordinador, comunidad,
                          y web, app, revisor-web y despliegue para la web y la app
.claude/commands/         los comandos de arriba
config/                   reglas de la cuenta y capturas bloqueadas
gta6espa/                 herramientas en Python (CLI: python -m gta6espa)
contenido/<id>/           ficha de cada pieza (pieza.yaml) y su diseno.py
docs/                     estrategia, formatos, lecciones y guías
compartido/               datos que lee la web y pendientes entre áreas
web/                      Atlas de Leonida (PWA + Worker), ver web/README.md
android/                  app Android (TWA), ver android/README.md
tests/                    pruebas (python3 -m pytest -q)
trabajo/                  todo lo pesado o privado; no se sube nunca
```

Cada pieza pasa por estos estados, y la herramienta no deja saltarse ninguno:
`idea → aprobada → redactada → disenada → revisada → subida → programada → publicada`

Requisitos: conectores de Google Drive y Metricool, Python 3.11+ (`pip install -r requirements.txt`) y ffmpeg.

## Web y app
Pídeselo al director en Claude Code: lanza el agente `web` (cambios en `web/`) o `app` (cambios en `android/`), después `revisor-web` y, con tu permiso, `despliegue`. Atajos: `/atlas` y `/desplegar`. Comandos de la web, desde `web/`: `npm run build`, `npm run dev` (vista local en `http://127.0.0.1:4173`) y `npm run comprobar` (recorrido con Playwright). La app se compila en el ordenador de Pablo o en CI, porque este entorno no tiene el SDK de Android. Ningún despliegue ni publicación en Google Play sin permiso de Pablo.

Ejemplo de encargo: «Añade al Atlas las guías publicadas esta semana y comprueba la portada en móvil».
