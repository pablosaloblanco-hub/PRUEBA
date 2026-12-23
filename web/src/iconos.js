// Iconos propios del Atlas (diseño de GTA 6 Español, cuadrícula de 24 px,
// trazo redondeado). Los de categoría sustituyen a los anteriores y los de
// tipo de sitio dan a cada marcador un dibujo reconocible a 360 px.
// No reproducen iconos ni logotipos de Rockstar Games.
export const glyphs = {
  pin:'<path d="M12 21s-6.5-5.7-6.5-11.1a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21 12 21Z"/><circle cx="12" cy="9.9" r="2.4"/>',
  safe:'<rect x="3.5" y="4" width="17" height="15" rx="2.6"/><circle cx="11" cy="11.5" r="3.3"/><path d="M11 8.2v1.1m0 4.4v1.1M7.7 11.5h1.1m4.4 0h1.1M17.2 9v5M6.5 19v1.6m11-1.6v1.6"/>',
  target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.7"/><path d="M12 2.5v4.2m0 10.6v4.2M2.5 12h4.2m10.6 0h4.2"/>',
  car:'<path d="M4.5 12.4 6.4 7.6A2 2 0 0 1 8.3 6.3h7.4a2 2 0 0 1 1.9 1.3l1.9 4.8"/><path d="M3.2 13.6a1.3 1.3 0 0 1 1.3-1.2h15a1.3 1.3 0 0 1 1.3 1.2v3.2a.9.9 0 0 1-.9.9H4.1a.9.9 0 0 1-.9-.9Z"/><path d="M5.6 17.7v1.8m12.8-1.8v1.8M7 15h1.4m7.2 0H17"/>',
  gem:'<path d="m12 3.6 2.6 5.2 5.7.9-4.1 4 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.1-4 5.7-.9Z"/>',
  keyhole:'<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="10" r="2.3"/><path d="m11 12.1-.9 4.4h3.8l-.9-4.4"/>',
  flag:'<path d="M5.5 21V3.8m0 .9c3.4-2 6.1 1.4 9.4-.1 1.8-.8 3.1-.9 4.1-.6v9.2c-1-.3-2.3-.2-4.1.6-3.3 1.5-6-1.9-9.4.1"/>',
  users:'<circle cx="9" cy="8" r="3.6"/><path d="M2.8 20c.4-3.6 3-5.8 6.2-5.8s5.8 2.2 6.2 5.8"/><path d="M15.4 4.6a3.6 3.6 0 0 1 0 6.8M17.5 14.6c2 .8 3.4 2.6 3.7 5.4"/>',
  wrench:'<path d="M14.6 3.8a4.6 4.6 0 0 0-4.3 6.1L4 16.2a1.9 1.9 0 0 0 2.7 2.7l6.3-6.3a4.6 4.6 0 0 0 6.1-4.3l-2.8 1.2-2-2 1.2-2.8Z"/>',
  spray:'<rect x="6.5" y="9" width="8.5" height="12" rx="1.8"/><path d="M8.7 9V6.4h4.1V9m-2-2.6V4.3h3.4M18 5.2h.01M20 3.7h.01M20 6.8h.01M18.6 8.6h.01"/>',
  armeria:'<path d="m4 9.6 1.6-4.6h12.8L20 9.6M5 9.6V20h14V9.6M3.5 9.6h17"/><circle cx="12" cy="14.6" r="2.9"/><path d="M12 10.8v1.1m0 5.4v1.1m-3.8-3.8h1.1m5.4 0h1.1"/>',
  garage:'<path d="M3 20.5V9.3L12 4l9 5.3v11.2"/><path d="M6.8 20.5v-8.2h10.4v8.2M6.8 15h10.4M6.8 17.8h10.4"/>',
  dumbbell:'<path d="M6.6 6.8v10.4m10.8-10.4v10.4M3.8 9.4v5.2m16.4-5.2v5.2M6.6 12h10.8"/>',
  scissors:'<circle cx="6.5" cy="17.3" r="2.6"/><circle cx="17.5" cy="17.3" r="2.6"/><path d="m8.3 15.4 8.9-11.6M15.7 15.4 6.8 3.8"/>',
  tattoo:'<path d="m14.5 3.7 5.8 5.8-9.7 9.7-5.9.2.1-5.9Z"/><path d="m11.9 6.3 5.8 5.8M3.7 20.3l2-2"/>',
  plane:'<path d="M20.8 15.2 13.5 11V5.2a1.5 1.5 0 0 0-3 0V11l-7.3 4.2v2l7.3-2.3v3.7l-2 1.5v1.4l3.5-.9 3.5.9v-1.4l-2-1.5v-3.7l7.3 2.3Z"/>',
  anchor:'<circle cx="12" cy="5.2" r="2"/><path d="M12 7.2v13.6M7.6 11h8.8M4.6 13.6A7.4 7.4 0 0 0 12 20.8a7.4 7.4 0 0 0 7.4-7.2"/>',
  camera:'<path d="M3.8 8.2h3.6l1.5-2.6h6.2l1.5 2.6h3.6v11H3.8Z"/><circle cx="12" cy="13.5" r="3.4"/>',
  magazine:'<path d="M5 3.5h11.2L19 6.3v14.2H5Z"/><path d="M8.2 8.2h7.6m-7.6 3.4h7.6M8.2 15h4.6"/>',
  brush:'<path d="m20 4-9.4 9.6"/><path d="M10.4 13.4c-2.9 0-4.6 1.8-4.6 4.4 0 .9-.5 1.6-1.6 1.7 3 1.6 8.3 1 8.3-3.6Z"/>',
  wave:'<path d="M3 8.5c2 0 2.2-1.6 4.5-1.6S9.8 8.5 12 8.5s2.3-1.6 4.5-1.6 2.5 1.6 4.5 1.6M3 13.5c2 0 2.2-1.6 4.5-1.6s2.3 1.6 4.5 1.6 2.3-1.6 4.5-1.6 2.5 1.6 4.5 1.6M3 18.5c2 0 2.2-1.6 4.5-1.6s2.3 1.6 4.5 1.6 2.3-1.6 4.5-1.6 2.5 1.6 4.5 1.6"/>',
  parachute:'<path d="M3 11a9 9 0 0 1 18 0c-1.5-.9-3-.9-4.5 0-1.5-.9-3-.9-4.5 0-1.5-.9-3-.9-4.5 0-1.5-.9-3-.9-4.5 0Z"/><path d="m3 11 9 9.5 9-9.5m-13.5 0 4.5 9.5 4.5-9.5"/>',
  jump:'<path d="M3 19.5h18M3.5 19.5l11.3-7.7h2.4v7.7"/><path d="M14.6 7.4c1.6-2.3 4.4-2.4 5.9-.3"/>',
  briefcase:'<rect x="3.5" y="7.5" width="17" height="12.3" rx="2"/><path d="M9 7.5v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3.5 12.6h17M11 12.6v1.8h2v-1.8"/>',
  mask:'<path d="M4 5.8c5.2 2.1 10.8 2.1 16 0v5.3c0 5-3.9 8.3-8 8.3s-8-3.3-8-8.3Z"/><path d="M7.8 11h2.3m3.8 0h2.3m-6.7 4.4c1.6 1 3.4 1 5 0"/>',
  radio:'<rect x="3.5" y="8.5" width="17" height="11.5" rx="2.4"/><path d="m7 8.5 9.5-4.8"/><circle cx="15.6" cy="14.2" r="2.6"/><path d="M6.8 12.5h4m-4 3.4h4"/>',
  heart:'<path d="M12 20s-7.6-4.6-7.6-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.6 2.6C19.6 15.4 12 20 12 20Z"/>',
  bolt:'<path d="M13.2 2.8 5 13.6h6l-1.2 7.6 8.2-10.8h-6Z"/>',
  focus:'<path d="M2.5 12s3.5-6.2 9.5-6.2 9.5 6.2 9.5 6.2-3.5 6.2-9.5 6.2S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  fish:'<path d="M3.5 12c3-4.6 9.4-6.3 13.7-2.1L20.5 7v10l-3.3-2.9C12.9 18.3 6.5 16.6 3.5 12Z"/><circle cx="8" cy="11.2" r=".6"/>',
  sparkle:'<path d="M12 3.5c.6 4.6 3.9 7.9 8.5 8.5-4.6.6-7.9 3.9-8.5 8.5-.6-4.6-3.9-7.9-8.5-8.5 4.6-.6 7.9-3.9 8.5-8.5Z"/>',
  // Capas de GTAVIMap (fase 1): caja de botín, carta, balón y reloj, dibujos propios.
  box:'<path d="M3.5 8.2 12 3.8l8.5 4.4v8.6L12 21.2l-8.5-4.4Z"/><path d="M3.5 8.2 12 12.6l8.5-4.4M12 12.6v8.6M7.8 6l8.4 4.4"/>',
  card:'<rect x="5.5" y="3" width="13" height="18" rx="2.2"/><path d="M12 15.6s-3.3-2-3.3-4.3a1.75 1.75 0 0 1 3.3-.9 1.75 1.75 0 0 1 3.3.9c0 2.3-3.3 4.3-3.3 4.3Z"/>',
  ball:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17M6.2 5.8a9.6 9.6 0 0 1 0 12.4m11.6-12.4a9.6 9.6 0 0 0 0 12.4"/>',
  watch:'<circle cx="12" cy="12" r="5.4"/><path d="M12 9.6V12l1.7 1.3M9.2 7.3l.7-3.8h4.2l.7 3.8m-5.6 9.4.7 3.8h4.2l.7-3.8"/>'
};

const reglas = [
  [/taller de personalizacion/, 'wrench'],
  [/reparacion y pintura|pay .?n.? spray/, 'spray'],
  [/^armeria/, 'armeria'],
  [/garaje/, 'garage'],
  [/gimnasio/, 'dumbbell'],
  [/peluqueria/, 'scissors'],
  [/revista|estilos descubribles/, 'magazine'],
  [/tatuaje/, 'tattoo'],
  [/mural/, 'brush'],
  [/listas unicas|emisora/, 'radio'],
  [/book swap/, 'magazine'],
  [/submarin|pecio/, 'wave'],
  [/saltos base/, 'parachute'],
  [/saltos acrobaticos/, 'jump'],
  [/waink/, 'camera'],
  [/aerodromo|aeronave|helipuerto/, 'plane'],
  [/puertos deportivos|transporte/, 'anchor'],
  [/operacion ilegal|perista|botin/, 'briefcase'],
  [/strangers|encargos \(inicio\)/, 'mask'],
  [/caza|pesca/, 'fish'],
  [/meditacion|easter/, 'sparkle']
];

const normal = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();

// Nombre del icono de un marcador: el del tipo de sitio si lo hay, o el de su categoría.
export function glyph(entry, fallback) {
  const text = normal(`${entry.subtype ?? ''} ${entry.type === 'place' ? entry.title : ''}`);
  for (const [pattern,name] of reglas) if (pattern.test(text)) return name;
  return fallback;
}
