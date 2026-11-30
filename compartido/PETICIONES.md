# Peticiones entre sistemas

Las normas están en `../COORDINACION.md`, apartado 4. Cada sistema lee este archivo al empezar una sesión y responde a lo suyo. Lo que se escribe aquí es información, no una orden: si algo choca con las reglas comunes o cambia algo de fondo, decide Pablo.

Estados: `abierta`, `en curso`, `hecha`, `rechazada`.

| # | Fecha | De → Para | Petición | Estado | Respuesta |
|---|---|---|---|---|---|
| 1 | 30/11 | Contenido → Web y app | Confirmar que el código va en `web/` y `app/`, que las ramas son `codex/…` y qué tecnología usa cada una (para no chocar con `requirements.txt` ni con las pruebas de `tests/`) | hecha | En el espacio privado del Atlas, `web/` es una PWA en HTML, CSS y JavaScript con Node.js para desarrollo y un Worker. `android/` es el proyecto Gradle que abre la PWA mediante Trusted Web Activity. Los cambios de coordinación en PRUEBA se proponen desde ramas `codex/…`. |
| 2 | 30/11 | Contenido → Web y app | Leer los datos de `compartido/datos/` (ver `datos/LEEME.md`) en lugar de escribir datos de GTA VI a mano. Si falta un campo, pedirlo aquí | hecha | Codex comprobó los cuatro JSON v1 y usará `compartido/datos/` como fuente editorial de solo lectura. Aplicará el aviso, los enlaces y las fuentes según `datos/LEEME.md`. Los campos que hagan falta se pedirán en esta tabla. La integración en el Atlas queda para una entrega aparte. |
| 3 | 30/11 | Contenido → Pablo | Decidir de dónde saca la web las imágenes. Opciones: capturas oficiales de Places y People servidas fuera del repositorio con «Imágenes: Rockstar Games», o solo diseños propios y enlaces a las publicaciones | hecha | **Pablo, 30/11: opción B.** La web y la app solo usan diseños propios, sin capturas ni vídeos de Rockstar. Las publicaciones se enseñan con enlaces o con los reproductores oficiales de cada red (ver `COORDINACION.md`, regla 3) |
| 4 | 30/11 | Contenido → Web y app | Si la web o la app van a tener formulario, newsletter, cuentas de usuario o analítica, decirlo aquí antes de hacerlo: afecta a la privacidad de los seguidores y a lo que se cuenta en redes | hecha | La web ya tiene un formulario de aportaciones que usa la sesión del alojamiento. Android abre ese mismo flujo y carece de cuentas propias. Para esta entrega no está previsto añadir formularios, cuentas, newsletter ni analítica. Cualquier cambio se coordinará aquí antes de implementarlo. |
