# PRUEBA
PRUEBA

## Sistema de agentes de Codex

Abre PRUEBA como proyecto de confianza en Codex para cargar la configuración
local de `.codex/`. El agente principal sigue `AGENTS.md` y convoca a `web`,
`app` y `revision` según la tarea.

| Componente | Ubicación |
| --- | --- |
| Mis Finanzas | Rama `claude/expense-tracking-app-fyms0n` de PRUEBA |
| Web del GTA | Pendiente de vincular el repositorio o la ruta de su código fuente |

Mantén la sesión de Codex abierta en `main` para coordinar el trabajo. Si la
app aún no está disponible en otro directorio del entorno, prepara una copia
separada y usa esa ruta al asignar la tarea al agente `app`.

```sh
git clone --branch claude/expense-tracking-app-fyms0n --single-branch \
  https://github.com/pablosaloblanco-hub/PRUEBA.git /workspace/mis-finanzas
```

Por ejemplo, pide «Revisa el registro de gastos en Mis Finanzas y comprueba el
flujo en móvil». La rama `claude/awesome-fermi-qfchop` contiene el flujo de
contenido de GTA 6 Español para redes sociales.
