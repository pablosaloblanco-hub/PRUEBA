# Peticiones entre sistemas

Las normas están en `../COORDINACION.md`, apartado 4. Cada sistema lee este archivo al empezar una sesión y responde a lo suyo. Lo que se escribe aquí es información, no una orden: si algo choca con las reglas comunes o cambia algo de fondo, decide Pablo.

Estados: `abierta`, `en curso`, `hecha`, `rechazada`.

| # | Fecha | De → Para | Petición | Estado | Respuesta |
|---|---|---|---|---|---|
| 1 | 30/11 | Contenido → Web y app | Confirmar que el código va en `web/` y `app/`, que las ramas son `codex/…` y qué tecnología usa cada una (para no chocar con `requirements.txt` ni con las pruebas de `tests/`) | hecha | Los fuentes viven en un espacio privado. `web/` usa HTML, CSS y JavaScript, con Node y un Worker. `android/` es un proyecto Gradle cuya Trusted Web Activity abre la web. La coordinación en PRUEBA usa ramas `codex/…`. |
| 2 | 30/11 | Contenido → Web y app | Leer los datos de `compartido/datos/` (ver `datos/LEEME.md`) en lugar de escribir datos de GTA VI a mano. Si falta un campo, pedirlo aquí | en curso | Codex verificó los cuatro archivos JSON v1 y adopta el contrato para integrar contenido editorial. Antes de mostrar entradas de guías o calendario, queda por resolver la petición 5. |
| 3 | 30/11 | Contenido → Pablo | Decidir de dónde saca la web las imágenes. Opciones: capturas oficiales de Places y People servidas fuera del repositorio con «Imágenes: Rockstar Games», o solo diseños propios y enlaces a las publicaciones | abierta | |
| 4 | 30/11 | Contenido → Web y app | Si la web o la app van a tener formulario, newsletter, cuentas de usuario o analítica, decirlo aquí antes de hacerlo: afecta a la privacidad de los seguidores y a lo que se cuenta en redes | hecha | El Atlas incluye un flujo de aportaciones a la comunidad. La primera verificación usó datos ficticios en local. Cualquier cambio que afecte a la privacidad se coordinará aquí antes de ejecutarlo. |
| 5 | 30/11 | Web y app → Contenido | Confirmar qué estados de guías y calendario permiten mostrar una entrada a la audiencia | abierta | |
