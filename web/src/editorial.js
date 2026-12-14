const rockstar = 'https://www.rockstargames.com/VI';

export const districts = [
  ['Vice City','vice-city','Costa urbana','Pasea por Ocean Beach, cruza los puentes de Vice Beach y ubica el aeropuerto al oeste de la ciudad.'],
  ['Leonida Keys','leonida-keys','Archipiélago','Sigue la ruta 1A desde Key Lento hasta Southwind y Mile Zero.'],
  ['Grassrivers','grassrivers','Humedales','Explora los alrededores de Hamlet, Watson Bay y Pelican Valley entre canales y carreteras elevadas.'],
  ['Port Gellhorn','port-gellhorn','Costa industrial','Oriéntate entre el puerto, Draper Island y la costa del condado de Kelly.'],
  ['Ambrosia','ambrosia','Interior de Leonida','Toma como referencia el lago Leonida y recorre el corredor industrial hacia Belville.'],
  ['Mount Kalaga','mount-kalaga','Parque nacional','Sitúa el parque del norte y sus conexiones hacia Grayson.'],
  ['Leonida Norte','bonanza','Norte de Leonida','Localiza las poblaciones de Bonanza y Millport antes de bajar hacia el lago.'],
  ['Costa Este','waning-sands','Litoral atlántico','Usa Waning Sands y el corredor de la I-97 para orientarte al este del lago.']
];

export const itineraries = [
  {
    id: 'costa-vice',
    title: 'Costa de Vice City',
    label: 'Exploración urbana',
    color: '#ff88bc',
    summary: 'Del centro urbano al paseo de Ocean Beach, con una parada en Vice Beach.',
    stops: ['vice-city','vice-beach','ocean-beach']
  },
  {
    id: 'cayos',
    title: 'De Key Lento a Mile Zero',
    label: 'Exploración de los cayos',
    color: '#78ead5',
    summary: 'Conoce el archipiélago a través de tres referencias de la ruta 1A.',
    stops: ['key-lento','southwind','mile-zero']
  },
  {
    id: 'explora-port-gellhorn',
    title: 'Explora Port Gellhorn',
    label: 'Costa y lugares de interés',
    color: '#f1b7e9',
    summary: 'Recorre el puerto, Draper Island y el entorno de Red Apple Orchard.',
    stops: ['port-gellhorn','draper-island','applesauce-bobcat']
  },
  {
    id: 'lago',
    title: 'Al sur del lago Leonida',
    label: 'Exploración del interior',
    color: '#a99bfa',
    summary: 'Ubica el lago, la ciudad industrial de Ambrosia y el acceso a Belville.',
    stops: ['lake-leonida','ambrosia','belville']
  },
  {
    id: 'vice-barrios',
    title: 'Barrios al oeste de la bahía',
    label: 'Exploración urbana',
    color: '#ff9ac7',
    summary: 'Desde el mercadillo Tisha-Wocka hasta Downtown, pasando por el estadio y Little Cuba.',
    stops: ['tisha-wocka','fleeca-field','little-cuba','downtown']
  },
  {
    id: 'circuitos-ambrosia',
    title: 'Circuitos y caminos de Ambrosia',
    label: 'Circuitos de interior',
    color: '#f6ab73',
    summary: 'Tres recintos al oeste del lago con trazados fácilmente reconocibles en el mapa.',
    stops: ['thrillbilly','ambrosia-raceway','ambrosia-rodeo']
  },
  {
    id: 'refugios-iniciales',
    title: 'Primeras referencias en los cayos',
    label: 'Exploración inicial',
    color: '#77dbfa',
    summary: 'Sitúa Key Lento, el refugio y la localidad de Southwind.',
    stops: ['key-lento','jason-refugio','southwind']
  },
  {
    id: 'saltos-kalaga',
    title: 'Saltos BASE de Mount Kalaga',
    label: 'Paracaidismo',
    color: '#72e89e',
    summary: 'Consulta las capturas para distinguir los dos puntos de salida del parque.',
    stops: ['mount-kalaga','base-kalaga','base-outcrop']
  },
  {
    id: 'norte-costa',
    title: 'De Mount Kalaga al Atlántico',
    label: 'Miradores y costa',
    color: '#78ead5',
    summary: 'Cruza desde el entorno del parque nacional hacia Millport, Barebone State Park y Vinewood Beach.',
    stops: ['mount-kalaga','tallaloko','millport','barebone-park','vinewood-beach']
  }
];

export const characters = [
  ['Jason Duval','Protagonista','Uno de los protagonistas presentados por Rockstar, asociado a Leonida Keys.','leonida-keys'],
  ['Lucia Caminos','Protagonista','Una de las protagonistas presentadas por Rockstar.',''],
  ['Cal Hampton','Entorno de Jason','Personaje presentado en Leonida Keys.','leonida-keys'],
  ['Brian Heder','Los cayos','Personaje asociado a un astillero en Leonida Keys.','leonida-keys'],
  ['Boobie Ike','Vice City','Empresario de Vice City con intereses en locales nocturnos, propiedades y música.','vice-city'],
  ['Dre’Quan Priest','Only Raw Records','Quiere hacerse un nombre en la escena musical de Vice City y ficha al dúo Real Dimez.','vice-city'],
  ['Real Dimez','Escena musical','Bae-Luxe y Roxy son amigas desde el instituto. Forman un dúo de rap con una fuerte presencia en redes.',''],
  ['Raul Bautista','Atracos','Personaje presentado en la sección Only in Leonida de Rockstar.','']
];

export const editionGuide = [
  ['Standard Edition','Incluye el juego base. El paquete Ultimate Edition Upgrade se puede adquirir aparte.','https://www.rockstargames.com/VI/editions'],
  ['Ultimate Edition','Incluye contenido adicional para el juego. Consulta la ficha oficial de la edición.','https://www.rockstargames.com/VI/add-ons/ultimate-edition'],
  ['Vintage Vice City Pack','Paquete adicional anunciado por Rockstar. Consulta la ficha oficial para ver su contenido.','https://www.rockstargames.com/VI/add-ons/vintage-vice-city','ocean-beach']
];

export const media = [
  ['youtube','Tráiler de lanzamiento','El vídeo oficial que acompañó la recta final hacia el estreno.',rockstar + '/launch-trailer'],
  ['map','Galería de lanzamiento','Capturas de Vice City y otras regiones de Leonida.',rockstar + '/launch-gallery'],
  ['music','Radio y banda sonora','Escucha muestras de las emisoras del juego y explora la música oficial.',rockstar + '/music'],
  ['layers','Mapa imprimible','Rockstar ofrece el plano de Leonida en varios formatos de descarga.',rockstar + '/media/artwork-wallpapers']
];

// El tercer campo es la respuesta de la compilación sin comunidad
// (ATLAS_SIN_COMUNIDAD=1); null oculta la pregunta en ese modo.
export const questions = [
  ['¿Cómo se usa el mapa?', 'Arrastra para desplazarte. Usa los botones de zoom, el gesto de pellizcar en móvil o las teclas + y − con el mapa enfocado. En ordenador, también puedes usar Ctrl y la rueda del ratón. Pasa el puntero por encima de un marcador para previsualizarlo o selecciónalo para abrir la ficha.'],
  ['¿Qué significan las ubicaciones aproximadas?', 'Los marcadores orientativos indican el entorno donde buscar. Consulta la pista y la fuente de la ficha para encontrar la entrada, el edificio o el tramo concreto.'],
  ['¿Cómo veo un código de caja fuerte?', 'Abre la guía de cajas fuertes y elige una ficha. Los códigos fijos se pueden revelar y copiar desde el mapa. En las cajas etiquetadas como variables, sigue la pista para encontrar la combinación en tu partida.'],
  ['¿Dónde se guarda mi progreso?', 'Tus guardados y visitas quedan en este navegador. En Mi partida puedes exportar una copia e importarla en el móvil o en otro navegador. Guarda una copia antes de borrar los datos del sitio.'],
  ['¿Qué oculta el modo sin spoilers?', 'Oculta los hallazgos de la comunidad marcados con spoilers y las combinaciones fijas. Puedes revelar el código de una caja desde su ficha con el modo sin spoilers activado.',
    'Oculta las fichas del capítulo 2 en adelante y las combinaciones fijas. Puedes revelar el código de una caja desde su ficha con el modo sin spoilers activado.'],
  ['¿Cómo envío una corrección?', 'Abre la ficha en el mapa y toca Proponer corrección. También puedes enviar una ubicación nueva desde Hallazgos de la comunidad. Añade una referencia o una captura propia del juego para que podamos comprobarla.', null]
];
