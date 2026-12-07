# Estilo de los Reels (Pablo, 07/12)

Pablo pidió: «hazlos más visuales y atractivos, mejora el gancho del principio, vídeos más limpios… priorizando la calidad del contenido antes que la cantidad». Desde el 10/12 todos los Reels nuevos siguen esto.

## Cuántos
- **2 Reels de gameplay al día**, a las 14:30 y las 20:30, en Instagram + TikTok + Short. Las horas están en `config/reglas.yaml`.
- **1 guía «dónde encontrar»** a las 18:00, en Instagram + TikTok + Short. Se hace con la grabación de Pablo (ver abajo).
- Si no hay un momento bueno para un hueco, **el hueco se deja vacío**. Mejor 1 Reel bueno que 2 flojos.

## Cómo se ven
- **Modo `limpio`** (`"modo": "limpio"` en `guion.json`): el juego ocupa 720×900 en el centro, con fondo desenfocado del mismo plano. No hay franjas oscuras ni título fijo arriba.
- **El pie solo lleva la marca**: «@gta6espa», pequeña. El crédito «Imágenes: Rockstar Games · Cuenta fan · No oficial» ya no va dentro del vídeo cuando todo es gameplay de Pablo.
  - Sigue en el texto de la publicación.
  - Si hay material de terceros (vídeos de Rockstar o clips de creadores), el guion lo añade con `"credito_video"`.
- **Calidad de imagen**: hasta 9 MB por Reel (`formatos.tamano_max_mb`). Drive lo acepta, comprobado con 7,3 MB.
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
