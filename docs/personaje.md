# El streamer digital de @gta6espa (Pablo, 13/12)

Pablo ha creado en ChatGPT un personaje tipo streamer para protagonizar las publicaciones. Es **la cara de la cuenta, no el que juega**: el gameplay sigue siendo de Pablo y así se dice en el texto.

> **Nico** (Pablo, 14/12): streamer virtual de 25 años, aspecto fotorrealista, lo genera Pablo con ChatGPT/Gemini. Se estrenó el 14/12 a las 20:30 con una guía. **Pablo, 14/12: las publicaciones de Nico se centran sobre todo en explicar contenido y enseñar dónde están armas y coches** (guías «Nico te lo encuentra»); los «Nico puntúa» quedan como secundarios.

## Cámara de Nico (cómo se monta hoy)
- `scripts/nico_camara.py entrada.mp4 salida.mp4 ventanas.json [y]`: pone a Nico como cámara de streamer (330 px, esquina izquierda, etiqueta «NICO · personaje IA») solo en las ventanas `[inicio, fin, origen]`. Usa el vídeo de gestos de Pablo (`trabajo/personaje/nico_gestos.mp4`, o `NICO_GESTOS`; copia en la carpeta privada de Drive «GTA 6 Español – Traspaso AGENTES GTA»), recortado para que no salgan los pósteres con el logo de GTA y sin su voz.
- Reels de gameplay: `y` 1190 (abajo). Guías de `guia-reel`: `y` 130 (arriba, entre la cabecera y la tarjeta «SIGUIENTE»).
- Ventanas: nunca sobre un golpe, humo, cascotes ni transiciones; nada de contar con los dedos un número distinto de la nota. Gestos sin números del vídeo actual: 7,65 s (señala abajo), 12,75 s (se señala), 14,3 s (señala abajo con las dos), 16,95 s (puños), 19,0 s (encoge los hombros).
- Pendiente de Pablo: clips de reacción sin pósteres y el kit de PNG (prompts del 14/12).

## Dónde sale
| Hueco | Qué hace |
|---|---|
| 10:00 feed (carrusel) | Portada y última diapositiva: «<Nombre> te enseña…» y la pregunta final |
| 13:00 historia | Hace la encuesta o el quiz del día (Pablo pone la pegatina) |
| 14:30 y 19:30 Reels | Reacciona abajo a la derecha (susto, risa, facepalm) en los golpes y da la nota final |
| 18:00 guía | Presenta: «<Nombre> te lleva a…» en el gancho y en el cierre |

Series fijas: **«<Nombre> puntúa»** (notas a cada maniobra), **«<Nombre> vs el récord»** (cronómetro), **«<Nombre> reacciona»** (top 3 de la semana) y **«<Nombre> te lo encuentra»** (guías).

## Kit de expresiones
- PNG con fondo transparente en `trabajo/personaje/<expresion>.png` (no se suben al repositorio), cuadrados y de al menos 600 px.
- Nombres de `config/reglas.yaml` → `personaje.expresiones`: neutral, risa, susto, facepalm, aplauso, pensando, senala, diez, cero.
- Siempre el mismo aspecto, ropa y colores. Si cambia, se rehace el kit entero.

## En el montador (`efectos`)
```json
"personaje": {"carpeta": "trabajo/personaje", "fija": "neutral", "tam": 300, "pos": [0.82, 0.83]},
"tramos": [{"inicio": 10, "fin": 14,
            "reacciones": [{"expresion": "susto", "t": 1.6, "dur": 1.4, "bocadillo": "¡NOOO! 😱"}]}]
```
- `fija` (opcional): expresión que se queda en pantalla cuando no hay reacción. Sin `fija`, solo sale en las reacciones.
- `t` cuenta desde el inicio del tramo ya montado, como las pegatinas. `bocadillo` (opcional) sale encima.
- Cuenta como pegatina para el tope de `docs/estilo-reels.md`, y **nunca tapa el golpe**: si el golpe pasa abajo a la derecha, cambia `pos`.

## Reglas
- La ficha lleva `personaje: true` y el texto de cada red incluye **«Personaje creado con IA»** (`validar` da error si falta). Al programar, se marca la etiqueta de contenido IA de Instagram y TikTok.
- No se parece a Lucia, a Jason ni a ningún personaje de Rockstar, ni a un streamer o persona real. Sin logos oficiales.
- Apto para todos los públicos: nada sexual, sin armas apuntando y sin violencia. Lo de `docs/normas-gameplay.md` vale también para él.
- No se presenta como persona real ni como quien juega.
- Voz con IA: solo si Pablo lo pide; es audio propio y no rompe «sin audio original».

## Cómo se mide
Dos semanas con la mitad de los Reels con personaje y la otra mitad sin él, del mismo formato. El analista compara vistas, porcentaje de salto, seguidores ganados y comentarios. Si no mejora, se queda solo en historias y carruseles.
