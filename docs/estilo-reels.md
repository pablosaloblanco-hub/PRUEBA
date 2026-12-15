# Estilo de los Reels (Pablo, 07/12)

Pablo pidió: «hazlos más visuales y atractivos, mejora el gancho del principio, vídeos más limpios… priorizando la calidad del contenido antes que la cantidad». Desde el 10/12 todos los Reels nuevos siguen esto.

## Cuántos
- **2 Reels de gameplay al día**, a las 14:30 y las 19:30 (20:30 hasta el 18/12), en Instagram + TikTok + Short. Las horas están en `config/reglas.yaml`.
- **1 guía «dónde encontrar»** a las 18:00, en Instagram + TikTok + Short. Se hace con la grabación de Pablo (ver abajo).
- Si no hay un momento bueno para un hueco, **el hueco se deja vacío**. Mejor 1 Reel bueno que 2 flojos.

## Cómo se ven
- **Modo `limpio`** (`"modo": "limpio"` en `guion.json`): el juego ocupa 1080×1350 en el centro, con fondo desenfocado del mismo plano. No hay franjas oscuras ni título fijo arriba.
- **El pie solo lleva la marca**: «@gta6espa», pequeña. El crédito «Imágenes: Rockstar Games · Cuenta fan · No oficial» ya no va dentro del vídeo cuando todo es gameplay de Pablo.
  - Sigue en el texto de la publicación.
  - Si hay material de terceros (vídeos de Rockstar o clips de creadores), el guion lo añade con `"credito_video"`.
- **Calidad de imagen (Pablo, 08/12: «se ven a una calidad muy baja»)**: salida 1080×1920 (antes 720×1280), escalado lanczos con un toque de nitidez, x264 `slow` a CRF 18 con techo de bitrate y audio a 192 kbps. Tope 7,2 MB por Reel (`formatos.tamano_max_mb`): el conector de Drive no admite más de ~7,5 MB por archivo (13 MB rechazado el 08/12).
- **Música (Pablo, 15/12): su canción «Vice City Drift»** es la música por defecto de los Reels. Está en `trabajo/musica/vice_city_drift.mp3` (no entra en git; copia en la carpeta del proyecto `/mnt/project-files/musica/vice_city_drift.mp3`). Dura 159 s: la parte con fuerza va de 25 a 77 s y de 102 a 152 s, así que en el guion se pone `"musica_inicio": 25` (o 102 para variar) y `volumen_musica` 0,45–0,55.
- **Volumen**: `efectos` deja el audio final en unos -15 LUFS con picos reales por debajo de -2 dBTP (`normalizar_audio`, una pasada aparte sobre el archivo terminado). Si se toca el audio después (otra mezcla, la cámara de Nico no lo toca), se vuelve a pasar y se mide con `ffmpeg -af ebur128=peak=true`.
- **Material de origen**: trabaja siempre con la grabación original a 1080p (las g3, g4 y g6 lo son). Nunca con las copias 720p de `p720/` ni con clips reescalados a 1280: sirven para buscar tramos, no para montar. Si hay que sacar un tramo de Drive, a resolución nativa y comprobando que dura lo que debe (Drive a veces corta la descarga). Las g5 son 720p a 1–3 Mbps: evítalas o úsalas sin zoom.
- **Zoom con cabeza**: cada zoom amplía píxeles. Con fuentes 720p, sin zoom; con 1080p, como mucho 1,2×.
- **Pocas pegatinas**: como máximo 1 en pantalla a la vez y unas 4–6 en todo el Reel.
  - Ninguna puede tapar lo que pasa.
  - Fuera las que solo repiten lo que ya se ve.
  - Los efectos de sonido se reservan para los golpes de verdad.
- **Tramos cortos y con ritmo**: de 1,5 a 4 s. Se corta en el movimiento y nada de planos muertos. Duración total de 15 a 30 s.

## El gancho (0–2 s)
- El **primer fotograma ya es acción**: el salto en el aire, el coche a punto de chocar o el objeto en mano. Nunca un menú, una salida parada o un plano vacío.
- El **texto del gancho** sale grande arriba, durante 1,5–2 s, con `"gancho": {"texto": "…", "dur": 2.0}`.
  - Tiene 3–6 palabras, abre una pregunta o una promesa y lleva como mucho 1 emoji.
  - Ejemplos: «NADIE SABE QUE ESTO EXISTE 🤫», «¿SALE VIVO DE ESTA? 😳» y «ARMA GRATIS EN 20 SEGUNDOS».
- **Nada de «Comenta SÍ o NO antes de ver el final»** (estrategia 13/12): es el gancho que más gente salta (57–63 % frente al 38–45 % de los mejores). El golpe va primero y la pregunta, al cierre. `validar` avisa si lo encuentra.
- **Formatos que más retienen** (13/12): «Puntúo mis maniobras» (notas en pantalla), récords con `cronometro`, «Expectativa vs realidad» y top 3 de golpes. Los paseos, paisajes y «vlogs» sin golpe no se hacen.
- No se repite el gancho en otra pegatina del principio. La llamada a comentar va al final, en el `cierre`.
- Receta que funciona: **0 s** el clímax a cámara lenta con el gancho encima → **«3 segundos antes…»** → la jugada completa → repetición corta → cierre con pregunta.

## Guía «dónde encontrar» (misiones, armas, coches, relojes)
Formato nuevo de Pablo (07/12): un Reel de 20–40 s en modo `limpio` con su gameplay, que enseña dónde está una recompensa y cómo cogerla.
1. **Gancho** (0–2 s): la recompensa en pantalla, ya cogida o a la vista, y el texto «DÓNDE ENCONTRAR <X> EN GTA 6».
2. **Dónde** (2–8 s): el mapa del juego con el punto, o un sitio que se reconozca (cartel, edificio, playa). Va con una etiqueta de zona, por ejemplo «📍 KEY LENTO · TORRE BADGER R&D».
3. **Cómo llegar** (8–25 s): el trayecto de Pablo acelerado (`"velocidad": 3` o 4), con 2 o 3 pasos numerados («1 · SUBE POR LA ESCALERA DE ATRÁS»).
4. **La recompensa** (último tramo): el momento de cogerla a velocidad normal, con el aviso o rótulo del juego visible y una pegatina con lo que es («🪂 PARACAÍDAS GRATIS»).
5. **Cierre**: «¿Qué quieres que busquemos mañana? 👇».

Normas:
- **La grabación es la prueba.** El texto solo cuenta lo que se ve en el vídeo de Pablo: dónde, cómo se llega y qué se consigue. Un dato que no salga en el vídeo (precio, si reaparece, en qué capítulo se desbloquea) pasa antes por el `investigador`.
- **Nada de historia.**
  - Ni misiones principales ni cinemáticas.
  - De las misiones secundarias, solo se enseña dónde y cómo empiezan.
  - Fuera el mapa si enseña iconos de misiones de la historia.
- **Armas** (`docs/normas-gameplay.md`): se ven y se recogen, nunca se apunta ni se dispara a personas.
- **Relojes y objetos de valor:** solo si se compran o se encuentran, nunca si se roban a alguien.
- **Recompensas ya usadas:** no se repiten. Se apuntan en las notas de la ficha y en el LÉEME.
