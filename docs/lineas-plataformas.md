# Una línea por plataforma (Pablo, 13/12)

Pablo: «crear líneas de publicaciones algo distintas adaptando el contenido a lo más eficaz en esa plataforma». La materia prima es la misma (grabaciones de Pablo, datos verificados y capturas permitidas), pero cada red recibe el formato que mejor le funciona según Metricool (17/11–12/12, `docs/estrategia.md`).

## Instagram: la cuenta que crece (de 3 a 438 seguidores)
| Hora | Qué | Por qué |
|---|---|---|
| 10:00 | Carrusel útil que se guarda: diccionarios, listas, «dónde encontrar», personajes como los presentó Rockstar | Un carrusel da el doble que una imagen suelta (139 frente a 67); el diccionario hizo 408 |
| 13:00 | Historia con encuesta o quiz (aquí van las preguntas a la comunidad) | Las preguntas en imagen suelta del feed se quedaron en 14–108 |
| 14:30 y 19:30 | Reel de gameplay: «Puntúo mis maniobras», récords con cronómetro, «Expectativa vs realidad», top 3 | Son los que menos gente salta (< 40 %) y los de más vistas (284–368) |
| 18:00 | Guía «dónde encontrar» en Reel | Pico de audiencia; los Reels de guía se guardan y comparten más que los de golpes |

Texto: primera línea que haga comentar, 2 líneas de contexto, pregunta y «Guárdalo» en carruseles y guías.

## TikTok: modo foto y búsqueda
| Hora | Qué | Por qué |
|---|---|---|
| 10:00 | El carrusel del día en **modo foto** | Modo foto: 331 de mediana frente a 150 del vídeo |
| 14:30 | Reel de gameplay (el mismo que Instagram) | Sigue sumando y alimenta el perfil |
| 18:00 | La guía en **modo foto**: 4–6 fotogramas de la grabación de Pablo con los pasos encima (ficha aparte, `formato: carrusel`, `redes: [tiktok]`) en lugar del vídeo | La guía de Tommy Vercetti en foto hizo 1.610, la mejor de la cuenta; en vídeo, 243–245 |
| 19:30 | Reel de gameplay | |

- Título y primera frase **como se buscaría**: «Cómo conseguir el caza militar en GTA 6», «Dónde está la pistola secreta de GTA 6». Parte de las vistas de las guías llega por la búsqueda.
- Texto corto (1–2 frases), 5–7 hashtags con `#parati`.
- Nunca más de 2 vídeos al día ni seguidos: los 20 vídeos que se quedaron en 0–6 vistas salieron en días de muchos vídeos.
- Los fotogramas de la grabación de Pablo son material propio: no cuentan como captura de terceros. Sin HUD de misiones de la historia, como en los Reels.

## YouTube: Shorts de golpes con título buscable
| Hora | Qué | Por qué |
|---|---|---|
| 14:30 y 19:30 | Short del Reel de gameplay | Es la red con más vistas: mediana 462 y 18 Shorts por encima de 1.000, casi todos de golpes |
| 18:00 | Short de la guía, con título de búsqueda | Rinde menos (124–248, salvo The Vault con 818), pero no cuesta nada más |
| Domingo 12:00 (prueba) | **«Lo mejor de la semana en GTA 6»**: vídeo horizontal de 3–6 min con los mejores tramos de la semana, sin audio original, música propia y capítulos | Los Shorts bajan de 716 a 420 de mediana; un vídeo largo suma tiempo de visionado, suscriptores y es lo que cuenta para monetizar |

- Título: pregunta o promesa + «GTA 6» + #Shorts. Nada de #parati.
- El vídeo largo usa tramos ya publicados (no repite tramos *dentro* del vídeo) y sigue `docs/normas-gameplay.md`. Se monta en 16:9 1920×1080 y se sube como `madeForKids: false`, categoría GAMING. El primero, cuando haya una semana con grabaciones nuevas.

## Cómo se aplica en el sistema
- El estratega planifica por red con esta tabla; las horas están en `config/reglas.yaml` (`lineas`).
- Una pieza que sale en varias redes lleva su texto propio por red en `textos` y su `titulo_tiktok` de búsqueda.
- La versión en modo foto de TikTok es otra ficha con `redes: [tiktok]`.
- El analista mide cada red con su métrica: Instagram (seguidores, salto del Reel, guardados), TikTok (vistas de modo foto y de búsqueda) y YouTube (vistas por Short y, en el vídeo largo, tiempo de visionado).
