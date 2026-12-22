---
description: Añade o corrige fichas del Atlas de Leonida (web y app) con datos verificados
argument-hint: <tema o lista de fichas>
---
1. Agente **investigador** sobre: $ARGUMENTS. Para cada ficha: dónde está, cómo se consigue, el capítulo a partir del que se puede (1 si no pide avanzar), si es +18 y al menos 2 fuentes serias (con una sola, «pendiente de verificación»).
2. Agente **web**: añade o corrige las fichas en `web/src/atlas-ampliacion.js` siguiendo la norma «contenido máximo» de `CLAUDE.md` (texto propio y neutro, sin escenas de la historia, `capitulo` y `adulto` cuando toque), y pasa `npm run build` y `npm run comprobar`.
3. Agente **revisor-web** sobre el cambio. Si lo devuelve, vuelve al paso 2.
4. Commit en una rama `claude/…` y pull request para Pablo. No se despliega: eso es `/desplegar`.
