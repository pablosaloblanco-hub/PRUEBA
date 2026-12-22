# Estrategia de @gta6espa

## Revisión del 13/12 (datos de Metricool del 17/11 al 12/12; Pablo: «ponla en marcha»)
Documento completo para Pablo: Claude Doc «Estrategia @gta6espa · diciembre 2026».
- **YouTube Shorts** es lo que más vistas da (mediana 462; 716 en noviembre y 420 en diciembre). Cada Reel de gameplay sale también como Short.
- **Instagram**: de 3 a 438 seguidores. Reels con mediana 209 (236 en diciembre). Retienen más «Puntúo mis maniobras», los récords con cronómetro, «Expectativa vs realidad» y los top 3. El gancho «Comenta SÍ o NO antes de ver el final» es el que más se salta (57–63 %): fuera.
- **Feed de Instagram**: carrusel útil 139 de mediana frente a 67 de la imagen suelta. Mejor: diccionario de 12 nombres (408). Las preguntas sueltas pasan a encuesta en la historia.
- **TikTok**: modo foto 331 de mediana frente a 150 del vídeo; la guía de Tommy Vercetti en foto hizo 1.610. Solo 27 seguidores. El carrusel del feed y, cuando se pueda, la guía salen también en modo foto.
- **Horas**: picos de audiencia a las 10:00 y 18:00 entre semana. El Reel de la tarde pasa de 20:30 a 19:30 como prueba desde el 19/12.
- **Historias**: Metricool no devuelve datos; se miran en la app.
- **Streamer digital**: presentador fijo de la cuenta, ver `docs/personaje.md`.
- **Una línea por plataforma** (Pablo, 13/12): Instagram para crecer (carruseles, historias-encuesta y Reels), TikTok en modo foto y con títulos de búsqueda, YouTube con Shorts de golpes y un vídeo largo semanal de prueba. Ver `docs/lineas-plataformas.md`.
- **Objetivos al 31/12**: 700 seguidores en Instagram, mediana de Reels 250 con salto < 45 %, modo foto de TikTok a 400, Shorts de vuelta a 700 y más de 5 guardados por carrusel.

## Estrategia de partida (20/11)

Sale de analizar dos guías que Pablo pasó el 19/11:
- el hilo de X de @everestchris6, «playbook para ganar dinero con GTA 6 con agentes»;
- el carrusel de @sergioprompts, «Contrata a Claude como gestor de tu página».

Aquí está solo lo que encaja con nuestras reglas.

## 1. El ángulo: nos adueñamos de uno, no de todo
«Las páginas que crecen rápido se adueñan de un ángulo.» El nuestro: **fails, físicas absurdas y vida diaria loca de GTA 6, en español de España y con gameplay propio**. Lo complementan noticias verificadas y lugares de Leonida (carruseles).
- Bio propuesta (la pone Pablo): «GTA 6 en español 🌴 Fails, físicas y lo más absurdo de Leonida · Gameplay propio en PS5 · Cuenta fan, no oficial».
- Cada Reel tiene que encajar en el ángulo. Si no encaja, va a carrusel o historia.

## 2. El primer fotograma es el remate
- No hay intro: el vídeo abre con el mejor golpe (`docs/guion-efectos.md`).
- Los 2 primeros segundos frenan el scroll. Hay que escribir 3 opciones de gancho y quedarse con la más corta.
- Las frases van cortas, como un amigo que te escribe sobre el juego.
- Duración: 15–30 s, la de los vídeos que mejor nos funcionen (ver § 6).

## 3. Portadas que se leen en la cuadrícula
Cada Reel lleva portada con 2–4 palabras enormes («¡NO LO VI!», «FÍSICAS 0/10», «ESTO NO VA BIEN»). Se hace así:
```
python -m gta6espa portada <id> --texto "FÍSICAS 0/10" --t 1.2
```
El publicador la sube a Drive y la manda como `videoThumbnailUrl` a Instagram y YouTube. TikTok se queda con el fotograma de 1,5 s.

## 4. Textos (fórmula)
Primera línea que haga comentar · 2 líneas cortas de contexto · pregunta · crédito · hashtags fijos.

## 5. Horarios: España y Latinoamérica
- La mayoría de fans de GTA en español están en España y en Latinoamérica, que va 5–7 h por detrás.
- Los huecos de las 19:30–22:30 (hora de Madrid) caen en la tarde de México, Colombia y Argentina; desde el 13/12 los datos piden acercar el Reel de la tarde al pico de las 18:00 (prueba a las 19:30).
- Cada lunes el analista consulta `getBestTimeToPostByNetwork` y propone mover horas si los datos lo piden.

## 6. Aprender de lo que funciona (outliers)
- Cada lunes el analista marca los **outliers**: las piezas con más del doble de la mediana de visualizaciones de su red en las últimas 2 semanas.
- Lo apunta en `docs/aprendizajes.md`: qué gancho, qué duración, qué portada, qué tema y a qué hora. El estratega y los editores lo leen antes de planificar o montar.
- Lo que no funciona también se apunta: «dejar de hacer».

## 7. Tendencias del día → las recreamos en nuestra partida
- Cada mañana (`/tendencias`) el investigador busca los 5 momentos de GTA 6 más compartidos en las últimas 24 h: canales oficiales de Rockstar y publicaciones públicas.
- Para cada uno: qué pasa, por qué se comparte, enlace y creador.
- Descarta filtraciones, piratería, trucos para «jugar antes» y todo lo que no se pueda confirmar.
- La salida principal es **cómo puede recrearlo Pablo en su partida**, porque eso es contenido propio sin riesgo. La secundaria, un clip en modo cita (`docs/clips-creadores.md`).

## 8. Control de calidad («gauntlet»)
- Nada se publica sin el visto bueno de un revisor que no ha hecho la pieza. Ya lo hacemos.
- **Cada veredicto que devuelve una pieza se apunta en `docs/lecciones-revisor.md`**, y editores y revisor lo leen antes de cada pieza, para no repetir el mismo fallo.

## 9. Crecer con comentarios
- La primera hora decide el alcance, así que Pablo responde en esa hora. El kit diario lo prepara `comunidad`.
- Las preguntas que se repiten en los comentarios se convierten en ideas de pieza: Pablo pega los comentarios y `comunidad` las saca.
- Comentarios con valor en cuentas grandes de GTA: los redacta `comunidad` y los publica Pablo. Nunca spam.

## 10. Monetización (cuando haya audiencia)
Ver `docs/monetizacion.md`.
