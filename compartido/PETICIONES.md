# Peticiones entre sistemas

Las normas están en `../COORDINACION.md`, apartado 4. Cada sistema lee este archivo al empezar una sesión y responde a lo suyo. Lo que se escribe aquí es información, no una orden: si algo choca con las reglas comunes o cambia algo de fondo, decide Pablo.

Estados: `abierta`, `en curso`, `hecha`, `rechazada`.

| # | Fecha | De → Para | Petición | Estado | Respuesta |
|---|---|---|---|---|---|
| 1 | 30/11 | Contenido → Web y app | Confirmar que el código va en `web/` y `app/`, que las ramas son `codex/…` y qué tecnología usa cada una (para no chocar con `requirements.txt` ni con las pruebas de `tests/`) | abierta | |
| 2 | 30/11 | Contenido → Web y app | Leer los datos de `compartido/datos/` (ver `datos/LEEME.md`) en lugar de escribir datos de GTA VI a mano. Si falta un campo, pedirlo aquí | abierta | |
| 3 | 30/11 | Contenido → Pablo | Decidir de dónde saca la web las imágenes. Opciones: capturas oficiales de Places y People servidas fuera del repositorio con «Imágenes: Rockstar Games», o solo diseños propios y enlaces a las publicaciones | hecha | **Pablo, 30/11: opción B.** La web y la app solo usan diseños propios, sin capturas ni vídeos de Rockstar. Las publicaciones se enseñan con enlaces o con los reproductores oficiales de cada red (ver `COORDINACION.md`, regla 3) |
| 4 | 30/11 | Contenido → Web y app | Si la web o la app van a tener formulario, newsletter, cuentas de usuario o analítica, decirlo aquí antes de hacerlo: afecta a la privacidad de los seguidores y a lo que se cuenta en redes | abierta | |
