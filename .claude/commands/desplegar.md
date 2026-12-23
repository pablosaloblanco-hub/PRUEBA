---
description: Despliega la web en Cloudflare o prepara una versión de la app, con permiso de Pablo
argument-hint: <web|app> [pruebas|produccion]
---
Antes de nada, confirma que Pablo ha pedido **este** despliegue ($ARGUMENTS) y a qué destino. Si no lo ha hecho, pregúntale y para.
0. `scripts/estado_ramas.sh`: si dice «FALTA MAIN», primero `git merge origin/main`, pruebas y vuelta a empezar. Nunca se despliega una rama sin todo `main`.
1. Agente **revisor-web** sobre lo que se va a desplegar (lo que haya cambiado en `web/` o `android/` desde el último despliegue). Sin APROBADO no se sigue.
2. Agente **despliegue** con el destino y el permiso de Pablo.
3. Resume a Pablo la URL o la versión, las comprobaciones y cómo volver atrás. Apunta la fecha y la versión en `docs/migracion-web-app.md` o en el registro que se acuerde.
