// Capas de GTAVIMap, fase 1 (Pablo, 23/12): coleccionables y secretos por capas,
// generados con `npm run gtavimap:importar` en datos/gtavimap-fase1.json.
// GTAVIMap (https://jeanropke.github.io/GTAVIMap/) permite reutilizar sus datos
// con crédito: aquí solo llegan posiciones, nombres del juego y la clasificación
// propia (textos, capítulo, +18, spoilers y fuentes). Ni su código, ni sus
// iconos, ni sus capturas; su mapa del juego se usa aparte, como fondo
// (mapa-oficial.js, «Mapa: Rockstar Games · vía GTAVIMap»). Se pide al abrir el
// mapa, después de las fichas: no pesa en la primera carga del inicio.
export const creditoDatos = 'Datos: GTAVIMap';
export const enlaceDatos = 'https://jeanropke.github.io/GTAVIMap/';

const escapar = (texto) => String(texto).replace(/[&<>"']/g,(letra) => `&#${letra.charCodeAt(0)};`);

// Cada punto se parece a una ficha (id, x, y, title, capitulo, adulto, spoiler)
// para que el mapa lo agrupe y lo filtre igual; `gv` lo distingue.
export async function cargarCapas(url = new URL('./datos/gtavimap-fase1.json',import.meta.url)) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`Capas de GTAVIMap: ${respuesta.status}`);
  const datos = await respuesta.json();
  if (datos.version !== 1 || !Array.isArray(datos.capas)) throw new Error('Capas de GTAVIMap: formato desconocido');
  // `icon` y `label` como en los grupos de data.js; los textos llegan escapados
  // para el HTML del mapa (los nombres llevan «&» y apóstrofos).
  const grupos = new Map(datos.grupos.map(([id,nombre,color,icon]) => [id,{id,nombre,label:nombre,color,icon,capas:[]}]));
  const capas = datos.capas.map(({puntos,grupo,nombre,que,como,nota,...resto}) => {
    const capa = {...resto,rawNombre:nombre,nombre:escapar(nombre),que:escapar(que),como:escapar(como),nota:nota ? escapar(nota) : '',grupo:grupos.get(grupo)};
    capa.puntos = puntos.map(([id,x,y,title,capitulo,marcas,texto,ficha]) => ({
      id,x,y,rawTitle:title,title:escapar(title),capa,gv:true,
      capitulo:capitulo ?? undefined,
      porConfirmar:capitulo == null,
      adulto:marcas.includes('a'),
      spoiler:marcas.includes('s'),
      pendiente:marcas.includes('p'),
      oculto:marcas.includes('o'),
      rawBody:texto ?? '',
      texto:texto ? escapar(texto) : '',
      ficha:ficha ?? undefined
    }));
    capa.grupo.capas.push(capa);
    return capa;
  });
  return {credito:datos.credito,enlace:datos.enlace,fuentes:Object.fromEntries(Object.entries(datos.fuentes).map(([clave,[texto,href]]) => [clave,[escapar(texto),href]])),grupos:[...grupos.values()].filter((grupo) => grupo.capas.length),capas};
}
