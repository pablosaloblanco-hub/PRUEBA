// Comprobación de los flujos principales con Playwright (Chromium).
// Arranca tres vistas locales propias (normal, con moderación simulada y sin
// capturas), recorre el inicio, el buscador, los catálogos, las emisoras, los
// personajes, el mapa, las fichas, las rutas, las guías y la comunidad
// en 1440×900 y 390×844, y guarda capturas en CAPTURAS (por defecto, en el
// directorio temporal del sistema). Uso: npm run comprobar
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.env.CAPTURAS || join(tmpdir(),'atlas-comprobar');
mkdirSync(out,{recursive:true});
const shot = (name) => join(out,name);
const failures = [];
const passed = [];

function check(condition, message) {
  (condition ? passed : failures).push(message);
  console.log(`${condition ? 'OK ' : 'ERR'} ${message}`);
}

// Las capturas oficiales solo existen si se ha ejecutado `npm run imagenes`.
const withMedia = existsSync(new URL('../dist/medios/medios.json',import.meta.url));
const credit = 'Imagen: Rockstar Games';
const notice = 'Imágenes: Rockstar Games · Cuenta fan · No oficial';

function serve(port, moderator = false, noMedia = false) {
  return new Promise((resolve,reject) => {
    const child = spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{
      cwd:new URL('..',import.meta.url),env:{...process.env,ATLAS_PREVIEW_MODERATOR:moderator ? '1' : '',ATLAS_SIN_MEDIOS:noMedia ? '1' : ''},stdio:['ignore','pipe','inherit']
    });
    child.stdout.on('data',(data) => { if (String(data).includes('Atlas local')) resolve(child); });
    child.on('exit',(code) => reject(new Error('La vista local terminó con código ' + code)));
  });
}

// Registra errores de consola; el 401 de la comunidad sin sesión es esperado,
// y el 404 de /medios/ también cuando la copia no tiene capturas.
function watch(page, label) {
  const errors = [];
  let expected401 = 0;
  let expected404 = 0;
  page.on('response',(response) => {
    const path = new URL(response.url()).pathname;
    if (response.status() === 401 && path.startsWith('/api/community')) expected401++;
    if (response.status() === 404 && path.startsWith('/medios/')) expected404++;
  });
  page.on('console',(message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror',(error) => errors.push('pageerror: ' + error.message));
  return () => {
    const unexpected = errors.filter((text) => !/status of (401|404)/.test(text));
    const count401 = errors.filter((text) => /status of 401/.test(text)).length;
    const count404 = errors.filter((text) => /status of 404/.test(text)).length;
    check(!unexpected.length && count401 <= expected401 && count404 <= expected404,`${label}: sin errores de consola salvo el 401 de la sesión de comunidad${expected404 ? ' y el 404 de /medios/' : ''}${unexpected.length ? ' → ' + unexpected.join(' | ') : ''}`);
  };
}

const numero = (text) => Number(String(text).replace(/\D/g,''));
const aviso = 'Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive';

// El catálogo, la radio y los personajes ya no entran en la primera carga: se
// traen cuando las cifras del inicio se acercan a la pantalla. La prueba baja
// hasta ellas, espera al catálogo y vuelve arriba.
async function inicioListo(page) {
  await page.waitForSelector('#inicio-cifras li');
  await page.locator('#inicio-cifras').scrollIntoViewIfNeeded();
  await page.waitForSelector('html[data-catalogo="listo"]');
  await page.evaluate(() => scrollTo(0,0));
}

// Inicio: accesos rápidos, cifras reales y aviso de cuenta fan.
async function inicio(page, mobile) {
  const label = mobile ? 'inicio móvil' : 'inicio';
  await page.goto(base + '/');
  await page.reload();
  if (mobile) {
    await page.waitForSelector('#inicio-cifras li');
    await page.waitForTimeout(600);
    const pesados = await page.evaluate(() => performance.getEntriesByType('resource').map((item) => item.name.split('/').pop()).filter((name) => /^(catalogo|radio|personajes|atlas-ronda3)\.js/.test(name)));
    check(!pesados.length,`${label}: la primera carga no trae catálogo, radio, personajes ni la ronda 3${pesados.length ? ' → ' + pesados.join(', ') : ''}`);
  }
  await inicioListo(page);
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'home' && await page.locator('#inicio').isVisible(),`${label}: / abre el inicio`);
  const accesos = await page.locator('#accesos .acceso').evaluateAll((nodes) => nodes.map((node) => [node.dataset.acceso,node.getAttribute('href'),node.getBoundingClientRect().height]));
  check(JSON.stringify(accesos.map(([id]) => id)) === '["mapa","sitios","armas","vehiculos","personajes","emisoras"]' && accesos.every(([,,height]) => height >= 88),
    `${label}: hay 6 accesos grandes (Mapa, Sitios, Armas, Vehículos, Personajes, Emisoras), de ${Math.round(Math.min(...accesos.map(([,,h]) => h)))} px de alto o más`);
  check(await page.locator('#buscar-todo').isVisible() && await page.locator('#buscar-todo').getAttribute('role') === 'combobox',`${label}: el buscador global se ve arriba y es un combobox`);
  check((await page.locator('#inicio .inicio-aviso').textContent()).includes(aviso),`${label}: el inicio lleva «${aviso}»`);
  await page.waitForFunction(() => !document.querySelector('#inicio-cifras').textContent.includes('—'),null,{timeout:8000}).catch(() => {});
  const cifras = await page.locator('#inicio-cifras strong').allTextContents();
  check(cifras.length === 5 && cifras.every((n) => numero(n) > 0),`${label}: las cifras del inicio cargan solas (${cifras.join(' · ')})`);
  await page.waitForTimeout(400);
  await page.screenshot({path:shot(mobile ? 'movil-inicio.png' : 'inicio.png'),fullPage:!mobile});
  await page.locator('#accesos [data-acceso="armas"]').click();
  await page.waitForSelector('#armas .item-card');
  check(await page.evaluate(() => location.hash === '#armas' && document.documentElement.dataset.page === 'armas') && await page.locator('#inicio').isHidden(),`${label}: el acceso «Armas» abre el catálogo de armas como página`);
  if (mobile) {
    const dock = await page.locator('.mobile-dock').isVisible();
    const nav = await page.locator('.top .navigation').isVisible();
    check(dock && !nav,`${label}: en móvil se usa la barra inferior y el menú superior se recoge`);
  }
}

// Buscador global con teclado: flechas, Intro y Escape.
async function buscador(page) {
  await page.goto(base + '/');
  await page.reload();
  await page.waitForSelector('#inicio-cifras li');
  await inicioListo(page);
  await page.keyboard.press('/');
  check(await page.evaluate(() => document.activeElement?.id) === 'buscar-todo','buscador: «/» lleva el foco al buscador del inicio');
  await page.evaluate(() => document.activeElement?.blur());
  await page.evaluate(() => document.querySelector('#app-menu').showModal());
  await page.keyboard.press('/');
  const conMenu = await page.evaluate(() => [document.querySelector('#app-menu').open,document.activeElement?.id]);
  check(conMenu[0] && conMenu[1] !== 'buscar-todo','buscador: con el menú abierto «/» no hace nada');
  await page.evaluate(() => document.querySelector('#app-menu').close());
  await page.locator('#buscar-todo').focus();
  await page.keyboard.type('infernus');
  await page.waitForSelector('#buscar-resultados [role="option"]');
  const caja = page.locator('#buscar-todo');
  check(await caja.getAttribute('aria-expanded') === 'true' && await page.locator('#buscar-resultados [role="option"]').count() >= 1,'buscador: «infernus» muestra resultados al momento');
  const textos = await page.locator('#buscar-resultados [role="option"]').allTextContents();
  const repetidos = (await page.locator('#buscar-resultados [role="option"] strong').allTextContents()).filter((titulo,i,lista) => lista.indexOf(titulo) !== i);
  check(!repetidos.length && textos.some((texto) => /Gold Rope Infernus/.test(texto) && texto.includes('Ver en el mapa')),`buscador: cada sitio sale una vez; el vehículo con ficha lo dice («Ver en el mapa»)${repetidos.length ? ' → ' + repetidos.join(', ') : ''}`);
  await page.keyboard.press('ArrowDown');
  const activa = await caja.getAttribute('aria-activedescendant');
  check(activa === 'opcion-0' && await page.locator('#opcion-0').getAttribute('aria-selected') === 'true','buscador: la flecha marca la primera opción con aria-activedescendant');
  await page.keyboard.press('ArrowDown');
  const marcada = await page.locator('#buscar-resultados [aria-selected="true"]').textContent();
  await page.locator('#buscar-todo').evaluate((node) => node.dispatchEvent(new Event('input',{bubbles:true})));
  await page.waitForTimeout(150);
  check(await page.locator('#buscar-resultados [aria-selected="true"]').textContent() === marcada && Boolean(await caja.getAttribute('aria-activedescendant')),'buscador: al rehacer la lista se conserva la opción marcada');
  await page.keyboard.press('ArrowUp');
  await page.screenshot({path:shot('buscador.png')});
  await page.keyboard.press('Enter');
  await page.waitForSelector('#detail:not([hidden])');
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'map' && /Infernus/i.test(await page.locator('#detail').textContent()),'buscador: Intro abre la ficha en el mapa');

  await page.goto(base + '/');
  await page.waitForSelector('#inicio-cifras li');
  await inicioListo(page);
  await page.locator('#buscar-todo').fill('master of puppets');
  await page.waitForFunction(() => [...document.querySelectorAll('#buscar-resultados [role="option"]')].some((node) => /Master of Puppets/i.test(node.textContent)),null,{timeout:8000});
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#emisora-dialog[open]');
  const dialogo = await page.locator('#emisora-dialog').textContent();
  check(dialogo.includes('The Chamber') && /Master of Puppets/i.test(await page.locator('#emisora-dialog [data-canciones]').textContent()),'buscador: una canción abre su emisora con la canción a la vista');
  // El primer Escape vacía el filtro de canciones (campo de búsqueda); el segundo cierra.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  const limpio = await page.locator('#emisora-dialog [data-cancion-buscar]').inputValue();
  if (await page.locator('#emisora-dialog').evaluate((node) => node.open)) await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check(!(await page.locator('#emisora-dialog').evaluate((node) => node.open)) && limpio === '','buscador: Escape vacía el filtro de canciones y después cierra la emisora');

  await page.goto(base + '/');
  await page.waitForSelector('#inicio-cifras li');
  await inicioListo(page);
  await page.locator('#buscar-todo').fill('zzqx');
  await page.waitForTimeout(300);
  check((await page.locator('#buscar-resultados').textContent()).includes('No hay resultados'),'buscador: sin coincidencias lo dice claramente');
  await page.keyboard.press('Escape');
  check(await page.locator('#buscar-resultados').isHidden() && await page.locator('#buscar-todo').getAttribute('aria-expanded') === 'false','buscador: Escape cierra la lista de resultados');
}

// Catálogos de armas y vehículos: búsqueda, clases, «Ver en el mapa» y «Mostrar más».
async function catalogos(page, mobile) {
  const label = mobile ? 'catálogos móvil' : 'catálogos';
  const {armas,vehiculos} = await import('../src/catalogo.js');
  const visibles = (lista) => lista.filter((item) => (item.capitulo ?? 1) <= 1 && !item.adulto).length;
  await page.goto(base + '/#armas');
  await page.reload();
  await page.waitForSelector('#armas .item-card');
  const seccion = page.locator('#armas');
  const total = numero(await seccion.locator('[data-cat-recuento]').textContent());
  check(total === visibles(armas),`${label}: el catálogo de armas cuenta ${total} armas visibles sin spoilers ni +18 (de ${armas.length})`);
  check((await seccion.textContent()).includes('ocultos por «Sin spoilers»'),`${label}: el catálogo avisa de cuántas armas oculta «Sin spoilers»`);
  if (!mobile) await page.screenshot({path:shot('armas.png')});
  else await page.screenshot({path:shot('movil-armas.png')});
  await seccion.locator('[data-cat-clase="Escopetas"]').click();
  const escopetas = numero(await seccion.locator('[data-cat-recuento]').textContent());
  const clases = await seccion.locator('.item-card .item-nombre p').allTextContents();
  check(escopetas > 0 && escopetas < total && clases.every((text) => text.startsWith('Escopetas')),`${label}: el filtro de clase deja solo las escopetas (${escopetas})`);
  check(await page.evaluate(() => document.activeElement?.dataset.catClase) === 'Escopetas','catálogos: el foco se queda en la clase elegida');
  await seccion.locator('[data-cat-clase=""]').click();
  // Un arma visible sin spoilers ni +18 y con ficha en el mapa (el GRX 556 pasó al capítulo 2).
  const objetivo = armas.find((item) => (item.capitulo ?? 1) <= 1 && !item.adulto && item.ficha);
  const termino = objetivo.nombre.split(' ').sort((x,y) => y.length - x.length)[0];
  await seccion.locator('[data-cat-buscar]').fill(termino);
  await page.waitForTimeout(150);
  const halladas = await seccion.locator('.item-card h3').allTextContents();
  const patron = new RegExp(termino.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');
  check(halladas.includes(objetivo.nombre) && halladas.every((text) => patron.test(text)),`${label}: buscar «${termino}» filtra al momento (${halladas.join(', ')})`);
  check(await page.evaluate(() => document.activeElement?.matches('[data-cat-buscar]')),`${label}: el campo de búsqueda no pierde el foco al escribir`);
  const boton = seccion.locator('.item-card [data-point]').first();
  const ficha = await boton.getAttribute('data-point');
  await boton.click();
  await page.waitForSelector('#detail:not([hidden])');
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'map' && await page.evaluate(() => location.hash) === '#explorar' && Boolean(ficha),`${label}: «Ver en el mapa» abre la ficha ${ficha} en el mapa`);

  await page.goto(base + '/#vehiculos');
  await page.reload();
  await page.waitForSelector('#vehiculos .item-card');
  const coches = page.locator('#vehiculos');
  const totalVeh = numero(await coches.locator('[data-cat-recuento]').textContent());
  check(totalVeh === visibles(vehiculos) && await coches.locator('.item-card').count() === 60,`${label}: el catálogo de vehículos cuenta ${totalVeh} y pinta los primeros 60`);
  await coches.locator('[data-cat-mas]').click();
  check(await coches.locator('.item-card').count() === 120 && await page.evaluate(() => document.activeElement?.classList.contains('item-card')),`${label}: «Mostrar más» añade 60 y lleva el foco a la primera nueva`);
  await coches.locator('[data-cat-mapa]').check();
  const conMapa = numero(await coches.locator('[data-cat-recuento]').textContent());
  const botones = await coches.locator('.item-card').evaluateAll((nodes) => nodes.every((node) => node.querySelector('[data-point]')));
  check(conMapa > 0 && conMapa < totalVeh && botones,`${label}: «Solo con ubicación en el mapa» deja ${conMapa} vehículos, todos con «Ver en el mapa»`);
  if (!mobile) await page.screenshot({path:shot('vehiculos.png')});
}

// Emisoras: tarjetas por emisora y lista de canciones con buscador, sin audio.
async function emisoras(page, mobile) {
  const label = mobile ? 'emisoras móvil' : 'emisoras';
  const {emisoras: todas} = await import('../src/radio.js');
  await page.goto(base + '/#emisoras');
  await page.reload();
  await page.waitForSelector('#emisoras-cuerpo [data-emisora]');
  const tarjetas = await page.locator('#emisoras-cuerpo [data-emisora]').count();
  const visibles = todas.filter((emisora) => (emisora.capitulo ?? 1) <= 1 && !emisora.adulto).length;
  check(tarjetas === visibles && await page.locator('#emisoras audio, #emisoras video').count() === 0,`${label}: ${tarjetas} emisoras visibles, sin audio ni vídeo`);
  check(!(await page.locator('#emisoras-cuerpo').textContent()).includes('Sniper of La Perle'),`${label}: la emisora del capítulo 3 queda oculta con «Sin spoilers»`);
  await page.screenshot({path:shot(mobile ? 'movil-emisoras.png' : 'emisoras.png')});
  await page.locator('#emisoras-cuerpo [data-emisora="flash-fm"]').click();
  await page.waitForSelector('#emisora-dialog[open]');
  const dialogo = page.locator('#emisora-dialog');
  const total = await dialogo.locator('[data-canciones] li').count();
  await dialogo.locator('[data-cancion-buscar]').fill('fame');
  await page.waitForTimeout(150);
  const filtradas = await dialogo.locator('[data-canciones] li').count();
  check(total === todas.find((emisora) => emisora.id === 'flash-fm').canciones.length && filtradas >= 1 && filtradas < total
    && (await dialogo.locator('[data-cancion-recuento]').textContent()).includes(`de ${total} canciones`),`${label}: Flash FM lista ${total} canciones y el buscador las filtra (${filtradas})`);
  const seleccion = todas.reduce((sum,emisora) => sum + emisora.canciones.length,0);
  check((await dialogo.textContent()).includes('Selección verificada en 2 fuentes') && await dialogo.locator('a.source').count() >= 2
    && todas.every((emisora) => emisora.canciones.length <= 12 && emisora.canciones.every((cancion) => cancion.length === 2)),
    `${label}: solo la selección verificada en 2 fuentes (${seleccion} temas, ≤ 12 por emisora, sin años) y enlaces a la lista completa`);
  if (!mobile) await page.screenshot({path:shot('emisora-abierta.png')});
  await dialogo.locator('[data-close-dialog]').click();
  await page.waitForTimeout(250);
  check(await page.evaluate(() => document.activeElement?.dataset.emisora === 'flash-fm'),`${label}: al cerrar, el foco vuelve a la tarjeta de la emisora`);
}

// Personajes: protagonistas sin fotos, atributos guardados y reparto sin spoilers.
async function personajes(page, mobile) {
  const label = mobile ? 'personajes móvil' : 'personajes';
  const {personajes: reparto} = await import('../src/personajes.js');
  await page.goto(base + '/#personajes');
  await page.reload();
  await page.waitForSelector('#persona-jason');
  const protas = page.locator('#personajes .protagonista');
  check(await protas.count() === 2 && await protas.locator('img').count() === 0 && await protas.locator('svg.retrato').count() === 2,`${label}: Jason y Lucia salen con ilustración propia, sin fotos`);
  check(await page.locator('#persona-jason .atributo').count() === 3 && (await page.locator('#personajes .como-subir').textContent()).length > 200,`${label}: cada protagonista tiene 3 atributos y la guía de cómo subirlos`);
  const segmentos = await page.locator('#personajes .nivel').evaluateAll((nodes) => nodes.map((node) => {
    const caja = node.getBoundingClientRect();
    return [caja.width,caja.height,parseFloat(getComputedStyle(node,'::before').height)];
  }));
  check(segmentos.length && segmentos.every(([ancho,alto,barra]) => Math.round(ancho) >= 44 && Math.round(alto) >= 44 && barra <= 16),`${label}: los segmentos de nivel tienen zona táctil de 44 px o más (${Math.round(Math.min(...segmentos.map(([a]) => a)))}×${Math.round(Math.min(...segmentos.map(([,h]) => h)))}) y la barra sigue fina`);
  const fotos = await page.locator('#personajes img').evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src') + ' ' + img.alt).join(' '));
  check(!/lucia|jason/i.test(fotos),`${label}: ninguna foto es de Lucia ni de Jason`);
  const visibles = reparto.filter((persona) => (persona.capitulo ?? 1) <= 1 && !persona.adulto).length;
  const tarjetas = await page.locator('#personajes .persona-card').count();
  check(tarjetas === visibles && (await page.locator('#personajes .reparto').textContent()).includes('ocultos por «Sin spoilers»'),`${label}: el reparto enseña ${tarjetas} personajes del capítulo 1 y avisa de los ocultos`);
  await page.screenshot({path:shot(mobile ? 'movil-personajes.png' : 'personajes.png')});
  if (!mobile) {
    await page.locator('[data-nivel="lucia:cardio:3"]').click();
    const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('gta6espa-atlas:niveles') ?? '{}'));
    const pulsados = await page.locator('#persona-lucia [data-nivel^="lucia:cardio:"][aria-pressed="true"]').count();
    check(pulsados === 3 && JSON.stringify(guardado).includes('3') && await page.evaluate(() => document.activeElement?.dataset.nivel === 'lucia:cardio:3'),'personajes: marcar el nivel 3 de cardio rellena 3 segmentos, se guarda y conserva el foco');
    await page.locator('#personajes [data-persona-buscar]').fill('kat');
    await page.waitForTimeout(150);
    const nombres = await page.locator('#personajes .persona-card h4').allTextContents();
    check(nombres.length >= 1 && nombres.length < tarjetas && nombres.some((nombre) => /kat/i.test(nombre)),`personajes: el buscador del reparto filtra (${nombres.join(', ')})`);
  }
}

// Mapa: agrupación de puntos y zoom suave hacia el cursor.
async function motor(page) {
  await page.goto(base + '/#explorar');
  await page.reload();
  await page.waitForSelector('html[data-catalogo="listo"] .map-point');
  await page.locator('#reset-map').click();
  await page.waitForTimeout(1400);
  const visibles = Number(await page.locator('#result-total').textContent());
  const puntos = await page.locator('#markers .map-point').count();
  const grupos = await page.locator('#markers .map-point.cluster').count();
  check(visibles > 400 && grupos > 0 && puntos < visibles / 2,`mapa: ${visibles} fichas se agrupan en ${puntos} marcadores (${grupos} grupos)`);
  const icono = await page.locator('#markers .map-point.pin svg').count();
  check(icono > 0,'mapa: los marcadores sueltos llevan icono propio de categoría');
  const box = await page.locator('#viewport').boundingBox();
  const sx = box.x + box.width * .62;
  const sy = box.y + box.height * .45;
  const leer = () => page.evaluate(() => {
    const matrix = new DOMMatrix(getComputedStyle(document.querySelector('#world')).transform);
    return {x:matrix.e,y:matrix.f,z:matrix.a};
  });
  const antes = await leer();
  const mundo = {x:(sx - box.x - antes.x) / antes.z,y:(sy - box.y - antes.y) / antes.z};
  await page.mouse.move(sx,sy);
  await page.mouse.wheel(0,-240);
  const pasos = [];
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(16);
    pasos.push((await leer()).z);
  }
  await page.waitForTimeout(900);
  const despues = await leer();
  const intermedios = new Set(pasos.map((z) => z.toFixed(3))).size;
  const deriva = Math.hypot(despues.x + mundo.x * despues.z - (sx - box.x),despues.y + mundo.y * despues.z - (sy - box.y));
  check(despues.z > antes.z * 1.3 && intermedios >= 4 && pasos.every((z,i) => i === 0 || z >= pasos[i - 1] - 1e-6),`mapa: la rueda acerca con suavidad (${intermedios} pasos intermedios, ×${(despues.z / antes.z).toFixed(2)})`);
  check(deriva < 3,`mapa: el zoom se centra en el cursor (el punto bajo el ratón se mueve ${deriva.toFixed(1)} px)`);
  const marcadores = await page.locator('#markers .map-point').count();
  check(marcadores > puntos,`mapa: al acercar se separan los grupos (${puntos} → ${marcadores} marcadores)`);
  await page.locator('#markers .map-point.cluster').first().click();
  await page.waitForTimeout(1200);
  check((await leer()).z > despues.z,'mapa: pulsar un grupo vuela hacia él y lo abre');
  await page.keyboard.press('Escape');

  // Clusters que no se pisan y nada dibujado bajo los botones de zoom.
  await page.locator('#reset-map').click();
  await page.waitForTimeout(1400);
  const marcas = await page.locator('#markers .map-point:not([hidden])').evaluateAll((nodes) => nodes.map((node) => {
    const caja = node.getBoundingClientRect();
    return {x:caja.x + caja.width / 2,y:caja.y + caja.height / 2,r:caja.width / 2,cluster:node.classList.contains('cluster')};
  }));
  const grupos2 = marcas.filter((marca) => marca.cluster);
  let pisados = 0;
  for (let i = 0; i < grupos2.length; i++) for (let j = i + 1; j < grupos2.length; j++) {
    if (Math.hypot(grupos2[i].x - grupos2[j].x,grupos2[i].y - grupos2[j].y) < (grupos2[i].r + grupos2[j].r) * .8) pisados++;
  }
  check(grupos2.length > 3 && pisados === 0,`mapa: los ${grupos2.length} grupos no se pisan entre sí (${pisados} solapados)`);
  const controles = await page.locator('.control-stack').boundingBox();
  const debajo = marcas.filter((marca) => marca.x > controles.x && marca.x < controles.x + controles.width && marca.y > controles.y && marca.y < controles.y + controles.height).length;
  check(debajo === 0,`mapa: ningún marcador queda dibujado bajo los botones de zoom (${debajo})`);

  // Arrastrar empezando sobre un marcador mueve el mapa y no abre la ficha.
  const pin = marcas.find((marca) => !marca.cluster && marca.x > box.x + 140 && marca.x < box.x + box.width - 200 && marca.y > box.y + 120 && marca.y < box.y + box.height - 160);
  if (pin) {
    const origen = await leer();
    await page.mouse.move(pin.x,pin.y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) {
      await page.mouse.move(pin.x - i * 12,pin.y - i * 6);
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
    await page.waitForTimeout(900);
    const fin = await leer();
    const abierta = await page.locator('#detail').isVisible();
    check(Math.hypot(fin.x - origen.x,fin.y - origen.y) > 100 && !abierta,`mapa: arrastrar desde un marcador desplaza el mapa (${Math.round(Math.hypot(fin.x - origen.x,fin.y - origen.y))} px) sin abrir su ficha`);
  } else check(false,'mapa: hay un marcador suelto para probar el arrastre');

  // Inercia suave: un arrastre rápido de 100 px no lleva el mapa más de ~140 px.
  const vacio = {x:box.x + box.width * .5,y:box.y + box.height * .5};
  const inicioInercia = await leer();
  await page.mouse.move(vacio.x,vacio.y);
  await page.mouse.down();
  for (let i = 1; i <= 5; i++) {
    await page.mouse.move(vacio.x + i * 20,vacio.y);
    await page.waitForTimeout(12);
  }
  await page.mouse.up();
  await page.waitForTimeout(1200);
  const finInercia = await leer();
  const recorrido = Math.abs(finInercia.x - inicioInercia.x);
  check(recorrido >= 100 && recorrido <= 145,`mapa: un arrastre rápido de 100 px desplaza ${Math.round(recorrido)} px en total (inercia suave, ≤ 140)`);
  await page.keyboard.press('Escape');
}

// Móvil a 360 px: entrar al mapa desde el inicio (acceso y barra inferior)
// deja la hoja del panel abajo y los controles del mapa a mano.
async function mapaDesdeInicio(browser) {
  const context = await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page = await context.newPage();
  for (const [via,selector] of [['el acceso «Mapa»','#accesos [data-acceso="mapa"]'],['la barra inferior','.mobile-dock a[href="#explorar"]']]) {
    await page.goto(base + '/');
    await page.reload();
    await page.waitForSelector('#inicio-cifras li');
    await page.locator(selector).click();
    await page.waitForFunction(() => document.documentElement.dataset.view === 'map');
    await page.waitForFunction(() => {
      const zoom = document.querySelector('#zoom-in').getBoundingClientRect();
      return document.elementFromPoint(zoom.x + zoom.width / 2,zoom.y + zoom.height / 2)?.closest('#zoom-in');
    },null,{timeout:3000}).catch(() => {});
    await page.waitForTimeout(300);
    const hoja = await page.evaluate(() => {
      const panel = document.querySelector('#map-panel').getBoundingClientRect();
      const zoom = document.querySelector('#zoom-in').getBoundingClientRect();
      const encima = document.elementFromPoint(zoom.x + zoom.width / 2,zoom.y + zoom.height / 2);
      return {visible:innerHeight - panel.top,alto:innerHeight,zoomLibre:Boolean(encima?.closest('#zoom-in'))};
    });
    check(hoja.visible > 0 && hoja.visible <= hoja.alto * .45 && hoja.zoomLibre,`móvil 360: al abrir el mapa desde ${via} el panel queda abajo (${Math.round(hoja.visible)} px de ${hoja.alto}) y «Acercar» se puede pulsar`);
    // El catálogo y la ronda 3 ya no se piden en reposo: los trae la propia vista del mapa.
    const listo = await page.waitForSelector('html[data-catalogo="listo"]',{timeout:10000}).then(() => true,() => false);
    check(listo,`móvil 360: al entrar al mapa desde ${via} llegan las fichas del catálogo y de la ronda 3`);
    if (selector.startsWith('#accesos')) {
      await page.waitForTimeout(600);
      await page.screenshot({path:shot('mapa-360.png')});
      const zoom = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('#world')).transform).a);
      const antes = await zoom();
      await page.locator('#zoom-in').click();
      await page.waitForTimeout(700);
      check(await zoom() > antes * 1.1,'móvil 360: «Acercar» acerca el mapa al pulsarlo');
    }
  }
  await context.close();
}

async function mapFlow(page, mobile) {
  const label = mobile ? 'móvil' : 'escritorio';
  await page.goto(base + '/#explorar');
  await page.reload();
  await page.waitForSelector('.map-point:not([hidden])');
  await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'map' && await page.locator('#viewport').isVisible(),`${label}: /#explorar arranca en el mapa a pantalla completa`);
  check(await page.locator('.map-art .lm-land').count() > 0,`${label}: el mapa dibuja la silueta de Leonida`);
  await page.waitForTimeout(600);
  check(await page.locator('#world.terrain-ready canvas.map-terrain').count() === 1,`${label}: el relieve se pinta una vez en un canvas bajo carreteras y etiquetas`);
  await page.screenshot({path:shot(mobile ? 'movil-mapa.png' : 'mapa.png')});

  if (mobile) {
    await page.locator('#mobile-filters').click();
    await page.waitForTimeout(400);
    check(await page.locator('#mobile-filters').getAttribute('aria-expanded') === 'true','móvil: la hoja inferior se abre');
    const heights = await page.locator('.category-bulk .quiet').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
    check(heights.length === 2 && heights.every((height) => height >= 40),`móvil: «Mostrar todo» y «Ocultar todo» miden al menos 40 px de alto (${heights.map(Math.round).join(', ')})`);
    const hideFound = await page.evaluate(() => {
      const body = document.querySelector('#panel-body');
      body.scrollTop = body.scrollHeight;
      const option = document.querySelector('#visited-toggle').closest('label').getBoundingClientRect();
      const dock = document.querySelector('.mobile-dock').getBoundingClientRect();
      const reachable = option.bottom <= dock.top;
      body.scrollTop = 0;
      return reachable;
    });
    check(hideFound,'móvil: «Ocultar encontrados» se puede ver por encima de la barra inferior');
  }
  const before = Number(await page.locator('#result-total').textContent());
  await page.locator('#categories input[data-type="safe"]').uncheck();
  const after = Number(await page.locator('#result-total').textContent());
  const safeLeft = await page.evaluate(() => [...document.querySelectorAll('#results .result')].filter((node) => node.getAttribute('style').includes('#f8cd78')).length);
  check(after < before && safeLeft === 0,`${label}: filtrar una categoría reduce las fichas (${before} → ${after})`);
  if (mobile) await page.screenshot({path:shot('movil-panel.png')});
  await page.locator('#show-all').click();
  check(Number(await page.locator('#result-total').textContent()) === before,`${label}: «Mostrar todo» recupera todas las categorías`);

  await page.locator('#search').fill('Vice Beach');
  await page.locator('#results [data-id="vice-beach"]').click();
  await page.waitForSelector('#detail:not([hidden])');
  await page.waitForTimeout(400);
  if (mobile) {
    const sheet = await page.evaluate(() => [document.querySelector('#map-panel').dataset.sheet,document.querySelector('#panel-body').scrollTop]);
    check(sheet[0] === 'peek' && sheet[1] === 0,'móvil: al abrir una ficha la hoja baja a «peek» con el buscador y el progreso a la vista');
  }
  const text = await page.locator('#detail').textContent();
  check(text.includes('Vice Beach') && text.includes('Vice City') && text.includes('Fuente'),`${label}: la ficha muestra título, región y fuente`);
  check(await page.locator('#detail [data-action="save"]').count() === 1 && await page.locator('#detail [data-action="route"]').count() === 1,`${label}: la ficha tiene «Guardar» y «Añadir a ruta»`);
  await page.locator('#detail [data-action="visit"]').click();
  if (!mobile) await page.screenshot({path:shot('ficha.png')});
  await page.reload();
  await page.waitForSelector('.map-point:not([hidden])');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('gta6espa-atlas:progress')));
  check(stored.visited.includes('vice-beach'),`${label}: «Marcar como encontrado» se guarda con la clave antigua de localStorage`);
  check((await page.locator('#progress-global').textContent()).includes('1 de'),`${label}: el progreso global cuenta el hallazgo tras recargar`);
  if (mobile) await page.locator('#mobile-filters').click();
  await page.locator('#search').fill('Vice Beach');
  await page.locator('#results [data-id="vice-beach"]').click();
  check(await page.locator('#detail [data-action="visit"]').getAttribute('aria-pressed') === 'true',`${label}: la ficha recuerda que está encontrada`);

  await page.locator('#detail [data-action="route"]').click();
  await page.locator('#route-name').fill('Ruta de prueba');
  await page.locator('#route-form [type="submit"]').click();
  await page.waitForTimeout(300);
  const routes = await page.evaluate(() => JSON.parse(localStorage.getItem('gta6espa-atlas:progress')).routes);
  check(routes.length === 1 && routes[0].stops[0] === 'vice-beach',`${label}: se crea una ruta desde la ficha`);
  const backup = await page.evaluate(async () => (await import('/progress.js')).createBackup(JSON.parse(localStorage.getItem('gta6espa-atlas:progress'))));
  check(JSON.parse(backup).visited.includes('vice-beach'),`${label}: el progreso sigue siendo exportable`);

  await page.goto(base + '/#guias');
  await page.waitForTimeout(300);
  const guides = page.locator('.publications');
  check(await guides.isVisible() && (await guides.textContent()).includes('Cuenta fan · No oficial'),`${label}: #guias muestra el aviso de cuenta fan`);
  const links = await guides.locator('.publication-links a').evaluateAll((nodes) => nodes.map((node) => node.href));
  check(links.length > 0 && links.every((href) => href.startsWith('https://')),`${label}: #guias enlaza las publicaciones (${links.length})`);
  check(await page.locator('#explorar').isHidden() && await page.locator('#inicio').isHidden(),`${label}: #guias se muestra como página, sin mapa ni inicio`);
}

// Teclado: el foco recorre cabecera, buscador y accesos, y siempre se ve.
async function keyboard(page) {
  await page.goto(base + '/');
  await page.reload();
  await page.waitForSelector('#inicio-cifras li');
  await page.locator('.top [data-app-menu]').focus();
  await page.keyboard.press('Tab');
  check(await page.evaluate(() => document.activeElement?.id) === 'buscar-todo','teclado: tras la cabecera el foco llega al buscador');
  let acceso;
  for (let i = 0; i < 10 && !acceso; i++) {
    await page.keyboard.press('Tab');
    acceso = await page.evaluate(() => document.activeElement?.dataset.acceso);
  }
  const anillo = await page.evaluate(() => {
    const node = document.activeElement;
    const style = getComputedStyle(node);
    const box = node.getBoundingClientRect();
    return {outline:style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,shadow:style.boxShadow !== 'none',visible:box.top >= 0 && box.bottom <= innerHeight + 1};
  });
  check(acceso === 'mapa' && (anillo.outline || anillo.shadow),`teclado: el primer acceso recibe el foco con un anillo visible`);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'map','teclado: Intro en el acceso «Mapa» abre el mapa');
}

async function overflow(browser, viewport, label) {
  const context = await browser.newContext({viewport});
  const page = await context.newPage();
  for (const path of ['/','/#explorar','/#guias','/#armas','/#vehiculos','/#emisoras','/#personajes','/#mi-partida']) {
    await page.goto(base + path);
    await page.reload();
    await page.waitForTimeout(500);
    const [scroll,width] = await page.evaluate(() => [document.documentElement.scrollWidth,innerWidth]);
    check(scroll <= width,`${label}: sin desbordamiento horizontal en ${path} (${scroll} ≤ ${width})`);
  }
  await context.close();
}

// Peso de la primera carga (sin caché): documento, código, datos e imágenes.
async function firstLoad(browser, path) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  await page.goto(base + path,{waitUntil:'load'});
  await page.waitForTimeout(2500);
  const bytes = await page.evaluate(() => performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource'))
    .reduce((sum,entry) => sum + (entry.transferSize || entry.encodedBodySize || 0),0));
  check(bytes <= 2.5 * 1024 * 1024,`peso: la primera carga de ${path} pesa ${(bytes / 1024 / 1024).toFixed(2)} MB (≤ 2,5 MB)`);
  await context.close();
}

// Contraste del crédito medido en píxeles: texto más claro frente al fondo
// mediano de su caja. Si un degradado lo tapara, el texto saldría apagado.
async function contrast(locator) {
  const png = await locator.screenshot();
  return locator.page().evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data),(char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    const canvas = new OffscreenCanvas(bitmap.width,bitmap.height);
    const context = canvas.getContext('2d');
    context.drawImage(bitmap,0,0);
    const pixels = context.getImageData(0,0,bitmap.width,bitmap.height).data;
    const channel = (value) => (value /= 255) <= .03928 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    const light = [];
    for (let i = 0; i < pixels.length; i += 4) light.push(.2126 * channel(pixels[i]) + .7152 * channel(pixels[i + 1]) + .0722 * channel(pixels[i + 2]));
    light.sort((a,b) => a - b);
    return (light[Math.floor(light.length * .99)] + .05) / (light[Math.floor(light.length / 2)] + .05);
  },png.toString('base64'));
}

// Con capturas: fotos reales, crédito visible, personas y galería de región.
async function photos(browser, mobile) {
  const label = mobile ? 'fotos móvil' : 'fotos';
  const context = await browser.newContext(mobile ? {viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2} : {viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,label);
  // Cargada y visible: descargada, con tamaño real y ya sin el fundido (opacidad 1).
  const loaded = (selector) => page.waitForFunction((css) => [...document.querySelectorAll(css)].some((img) => img.complete && img.naturalWidth > 0
    && Number(getComputedStyle(img).opacity) >= .99),selector,{timeout:8000}).then(() => true,() => false);
  await page.goto(base + '/');
  check(await loaded('#accesos .acceso img'),`${label}: los accesos del inicio cargan su foto oficial`);
  const accesos = await page.locator('#accesos .acceso').evaluateAll((nodes) => nodes.map((node) => [node.classList.contains('has-photo'),node.querySelector('.foto-credito')?.textContent]));
  check(accesos.length === 6 && accesos.every(([photo,text]) => photo && text === credit),`${label}: los 6 accesos llevan foto y «${credit}»`);
  const inicioCredit = page.locator('#inicio-credito');
  check(await inicioCredit.isVisible() && (await page.locator('#inicio .inicio-aviso').textContent()).includes('Imágenes: Rockstar Games'),`${label}: el aviso del inicio suma «Imágenes: Rockstar Games»`);
  const markup = await page.locator('#accesos img').first().evaluate((img) => ({srcset:img.getAttribute('srcset'),w:img.getAttribute('width'),h:img.getAttribute('height'),alt:img.getAttribute('alt')}));
  check(/800w/.test(markup.srcset) && /1600w/.test(markup.srcset) && markup.w && markup.h && markup.alt === '',`${label}: las fotos usan srcset 800/1600 con ancho y alto (y alt vacío porque son decorativas)`);
  const accesoContrast = await contrast(page.locator('#accesos .acceso .foto-credito').first());
  check(accesoContrast >= 4.5,`${label}: el crédito de los accesos se lee (contraste ${accesoContrast.toFixed(1)}:1)`);
  const tituloContrast = await contrast(page.locator('#accesos .acceso strong').first());
  check(tituloContrast >= 4.5,`${label}: el título de los accesos se lee sobre la foto (contraste ${tituloContrast.toFixed(1)}:1)`);
  if (!mobile) {
    const missing = await page.evaluate(async () => {
      const {destacadas} = await import('/medios.js');
      const ids = new Set((await (await fetch('/medios/medios.json')).json()).imagenes.map((image) => image.id));
      const refs = [...Object.values(destacadas.accesos),...Object.values(destacadas.regiones).flatMap((region) => [region.fondo,region.postal]),
        ...Object.values(destacadas.personas),...Object.values(destacadas.guias)].filter(Boolean);
      return refs.filter((id) => !ids.has(id));
    });
    check(!missing.length,`${label}: todas las fotos destacadas existen en medios.json${missing.length ? ' → faltan ' + missing.join(', ') : ''}`);
    const blocked = await page.evaluate(async () => {
      const {destacadas} = await import('/medios.js');
      return Object.values(destacadas.accesos).filter((id) => /lucia|jason/i.test(id));
    });
    check(!blocked.length,`${label}: ningún acceso usa fotos de Lucia ni de Jason`);
    await page.goto(base + '/#personajes');
    await page.reload();
    await page.waitForSelector('#persona-cal-hampton');
    check(await page.locator('#persona-cal-hampton img').count() === 0 && await page.locator('#persona-cal-hampton .persona-iniciales').count() === 1,`${label}: Cal Hampton sale con iniciales (su foto está bloqueada)`);
    const credited = await page.locator('#personajes .persona-card .foto').evaluateAll((nodes) => nodes.every((node) => node.querySelector('.foto-credito')?.textContent === 'Imagen: Rockstar Games'));
    check(credited,`${label}: cada foto de personaje lleva «${credit}»`);
    const sinFoto = await page.locator('#personajes .persona-card:not(:has(img)) .persona-iniciales').count();
    check(sinFoto === await page.locator('#personajes .persona-card:not(:has(img))').count() && sinFoto > 0,`${label}: los personajes sin foto permitida salen con iniciales (${sinFoto})`);
  }
  await page.goto(base + '/#regiones');
  await page.reload();
  await page.locator('#districts').scrollIntoViewIfNeeded();
  check(await loaded('#districts .district-photo img'),`${label}: las regiones muestran foto`);
  const districtContrast = await contrast(page.locator('#districts .district-photo .foto-credito').first());
  check(districtContrast >= 4.5,`${label}: el crédito de las tarjetas de región queda encima del degradado (contraste ${districtContrast.toFixed(1)}:1)`);
  check(await page.locator('.foto.is-broken').count() === 0,`${label}: ninguna foto rota`);
  const allCredited = await page.evaluate(() => [...document.querySelectorAll('img[src^="/medios/"]')].every((img) => img.closest('.foto,.postal-photo')?.querySelector('.foto-credito')));
  check(allCredited,`${label}: todas las fotos de la página llevan su crédito`);
  check(await page.locator('#footer-credit').isVisible() && (await page.locator('#footer-credit').textContent()).includes(notice),`${label}: el pie lleva «${notice}»`);
  await page.locator('#districts [data-region-page="vice-city"]').click();
  await page.waitForSelector('#region-page:not([hidden])');
  check(await page.evaluate(() => location.hash === '#region-vice-city' && document.activeElement?.id === 'region-page'),`${label}: «Ver región» abre la página de Vice City y le pasa el foco`);
  check(await loaded('#region-page .region-hero img'),`${label}: la página de región tiene foto de cabecera`);
  const stats = await page.locator('#region-page .region-stat').count();
  const thumbs = await page.locator('#region-page .gallery-item').count();
  check(stats >= 3 && thumbs >= 3,`${label}: la región muestra recuentos por categoría (${stats}) y galería (${thumbs})`);
  check(await page.locator('#region-page [data-district="vice-city"]').count() === 1,`${label}: la región tiene «Ver en el mapa»`);
  await page.waitForTimeout(500);
  await page.screenshot({path:shot(mobile ? 'movil-region.png' : 'region.png')});
  const first = page.locator('#region-page .gallery-item').first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  await page.waitForSelector('#lightbox[open]');
  check(await loaded('#lightbox-image') && (await page.locator('#lightbox figcaption').textContent()).includes(credit),`${label}: la galería abre el visor con la foto y su crédito`);
  await page.keyboard.press('ArrowRight');
  check((await page.locator('#lightbox-count').textContent()).startsWith('2 de'),`${label}: el visor pasa de foto con las flechas`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check(await page.evaluate(() => !document.querySelector('#lightbox').open && document.activeElement?.dataset.gallery === '0'),`${label}: Escape cierra el visor y devuelve el foco a la miniatura`);
  const penultimate = page.locator('#region-page .gallery-item').nth(thumbs - 2);
  await penultimate.scrollIntoViewIfNeeded();
  await penultimate.click();
  await page.waitForSelector('#lightbox[open]');
  await page.keyboard.press('Enter');
  const last = await page.evaluate(() => ({count:document.querySelector('#lightbox-count').textContent,id:document.activeElement?.id,disabled:document.activeElement?.disabled}));
  check(last.count.startsWith(`${thumbs} de`) && last.id === 'lightbox-prev' && !last.disabled,`${label}: en la última foto el foco pasa a un botón activo (${last.id})`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await page.locator('#region-page [data-region-close]').click();
  await page.waitForTimeout(200);
  const closed = await page.evaluate(() => ({hidden:document.querySelector('#region-page').hidden,hash:location.hash,
    focus:document.activeElement?.matches('#districts [data-region-page="vice-city"]')}));
  check(closed.hidden && closed.hash === '#regiones' && closed.focus,`${label}: «Cerrar región» devuelve el foco al botón que la abrió`);
  await page.locator('#districts [data-region-page="vice-city"]').click();
  await page.waitForSelector('#region-page:not([hidden])');
  await page.locator('#region-page [data-district="vice-city"]').click();
  await page.waitForTimeout(600);
  check(await page.evaluate(() => location.hash === '#explorar' && document.querySelector('#region').value === 'Vice City'),`${label}: «Ver en el mapa» centra el mapa en la región`);
  if (!mobile) {
    await page.locator('#search').fill('Vice City');
    await page.locator('#results [data-id="vice-city"]').click();
    await page.waitForSelector('#detail:not([hidden])');
    check(await loaded('#detail .detail-cover img'),`${label}: la ficha de un lugar lleva la foto de su región`);
    await page.evaluate(() => { window.comprobarPortada = document.querySelector('#detail .detail-cover img'); });
    await page.locator('#detail [data-action="save"]').click();
    const saved = await page.evaluate(() => {
      const img = document.querySelector('#detail .detail-cover img');
      return {same:img === window.comprobarPortada,opacity:getComputedStyle(img).opacity};
    });
    check(saved.same && saved.opacity === '1',`${label}: al guardar, la foto de la ficha no vuelve a negro ni repite el fundido (opacidad ${saved.opacity})`);
    await page.locator('#search').fill('Vice Beach');
    await page.locator('#results [data-id="vice-beach"]').click();
    await page.waitForSelector('#detail:not([hidden])');
    const other = await page.evaluate(() => getComputedStyle(document.querySelector('#detail .detail-cover img')).opacity);
    check(other === '1',`${label}: otra ficha de la misma región muestra la foto al momento (opacidad ${other})`);
    await page.goto(base + '/#mi-partida');
    await page.reload();
    await page.waitForTimeout(700);
    const rings = await page.locator('#progress-groups .progress-ring').count();
    const regions = await page.locator('#progress-regions .progress-region').count();
    check(rings >= 5 && regions >= 6,`${label}: Mi partida muestra anillos por categoría (${rings}) y % por región (${regions})`);
    await page.evaluate(() => document.querySelector('#mi-partida').scrollIntoView({block:'start',behavior:'instant'}));
    await page.waitForTimeout(400);
    await page.screenshot({path:shot('mi-partida.png')});
    check(await loaded('#progress-regions .progress-region img'),`${label}: las tarjetas de Mi partida cargan su foto`);
    const progressContrast = await contrast(page.locator('#progress-regions .foto-credito').first());
    check(progressContrast >= 4.5,`${label}: el crédito de Mi partida queda encima del degradado (contraste ${progressContrast.toFixed(1)}:1)`);
    await page.locator('#progress-regions [data-region-page="leonida-keys"]').click();
    await page.waitForSelector('#region-page:not([hidden])');
    await page.locator('#region-page [data-region-close]').click();
    await page.waitForTimeout(200);
    const back = await page.evaluate(() => ({hash:location.hash,focus:document.activeElement?.matches('#progress-regions [data-region-page="leonida-keys"]')}));
    check(back.hash === '#mi-partida' && back.focus,`${label}: al cerrar una región abierta desde Mi partida se vuelve a su tarjeta`);
  }
  done();
  await context.close();
}

// medios.json con fotos que faltan o con datos no válidos: se descartan y se usa
// el sustituto (otra foto de la región, iniciales o degradado).
async function alteredMedia(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  await context.route('**/medios/medios.json',async (route) => {
    const data = await (await route.fetch()).json();
    const find = (id) => data.imagenes.find((image) => image.id === id);
    find('vice-city-27').src[800] = 'https://example.com/vice-city-27-800.webp';
    find('leonida-keys-06').ancho = 'grande';
    data.imagenes = data.imagenes.filter((image) => !['vice-city-09','leonida-keys-01'].includes(image.id));
    data.imagenes.push({id:'falsa',tipo:'lugar',region:'Vice City',alt:'x',ancho:1600,alto:900,src:{800:'/medios/../falsa-800.webp',1600:'/medios/falsa-1600.webp'}});
    await route.fulfill({json:data});
  });
  const page = await context.newPage();
  const done = watch(page,'medios no válidos');
  await page.goto(base + '/');
  await page.waitForSelector('#accesos .acceso img');
  await page.waitForTimeout(800);
  const sources = await page.evaluate(() => [...document.querySelectorAll('img')].map((img) => img.getAttribute('src')).filter(Boolean));
  check(sources.every((src) => /^\/medios\/[a-z0-9-]+-(800|1600)\.webp$/.test(src) || !src.includes('medios')) && !sources.some((src) => /example\.com|\.\./.test(src)),'medios no válidos: se descartan rutas ajenas a /medios/ y tamaños que no son números');
  const mapa = await page.locator('#accesos [data-acceso="mapa"]').evaluate((node) => ({photo:node.classList.contains('has-photo'),images:node.querySelectorAll('img').length}));
  check(!mapa.photo && !mapa.images && await page.locator('#accesos .acceso.has-photo').count() === 5,'medios no válidos: el acceso sin foto usa su diseño propio y el resto mantiene la suya');
  await page.goto(base + '/#personajes');
  await page.reload();
  await page.waitForSelector('#persona-cal-hampton');
  await page.waitForTimeout(500);
  check(await page.locator('#persona-cal-hampton .persona-iniciales').count() === 1 && await page.locator('#persona-cal-hampton img').count() === 0,'medios no válidos: sin foto válida, Cal Hampton pasa a iniciales');
  await page.goto(base + '/#guias');
  await page.reload();
  await page.waitForTimeout(800);
  const safe = await page.locator('#featured [data-guide="safe"]').evaluate((node) => ({photo:node.classList.contains('has-photo'),images:node.querySelectorAll('img').length}));
  const others = await page.locator('#featured .guide-card.has-photo').count();
  check(!safe.photo && !safe.images && others >= 4,`medios no válidos: la guía sin foto usa su degradado y el resto mantiene la suya (${others})`);
  done();
  await context.close();
}

// Sin capturas (clon público): postales SVG propias y nada roto.
async function fallback(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'sin fotos');
  await page.goto(fallbackBase + '/');
  await page.waitForTimeout(1200);
  check(await page.locator('img[src^="/medios/"]').count() === 0,'sin fotos: el inicio no pide capturas que no existen');
  check(await page.locator('#accesos .acceso.has-photo').count() === 0 && await page.locator('#accesos .acceso').count() === 6 && await page.locator('#inicio-credito').isHidden(),'sin fotos: los accesos usan su diseño propio y no se muestra el crédito de imágenes');
  await page.screenshot({path:shot('sin-fotos-inicio.png')});
  await page.goto(fallbackBase + '/#personajes');
  await page.reload();
  await page.waitForSelector('#persona-cal-hampton');
  const cards = await page.locator('#personajes .persona-card').count();
  check(cards > 0 && await page.locator('#personajes .persona-iniciales').count() === cards && await page.locator('#personajes img').count() === 0,'sin fotos: los personajes se muestran con iniciales');
  await page.goto(fallbackBase + '/#regiones');
  await page.reload();
  await page.waitForTimeout(500);
  check(await page.locator('#districts .region-scene svg').count() >= 6 && await page.locator('#footer-credit').isHidden(),'sin fotos: las regiones usan escenas SVG propias');
  await page.locator('#districts [data-region-page="vice-city"]').click();
  await page.waitForSelector('#region-page:not([hidden])');
  check(await page.locator('#region-page .empty-state').isVisible() && await page.locator('#region-page .region-stat').count() >= 3,'sin fotos: la página de región muestra recuentos y un estado vacío en la galería');
  await page.goto(fallbackBase + '/#explorar');
  await page.reload();
  await page.waitForSelector('.map-point:not([hidden])');
  check(await page.locator('.map-point').count() > 0,'sin fotos: el mapa funciona igual');
  await page.screenshot({path:shot('sin-fotos-mapa.png')});
  done();
  await context.close();
}

async function community(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'moderación');
  await page.goto(moderatorBase + '/#hallazgos');
  await page.locator('#new-find').click();
  await page.waitForSelector('#find-form:not([hidden])');
  const form = page.locator('#find-form');
  await form.locator('[name="title"]').fill('Hallazgo ficticio de prueba');
  await form.locator('[name="region"]').selectOption('Grassrivers');
  await form.locator('[name="description"]').fill('Descripción ficticia para comprobar el flujo de revisión.');
  await form.locator('[name="x"]').evaluate((node) => { node.value = '420'; });
  await form.locator('[name="y"]').evaluate((node) => { node.value = '800'; });
  await form.locator('[name="consent"]').check();
  await form.locator('[name="terms"]').check();
  await form.locator('[type="submit"]').click();
  await page.waitForFunction(() => document.querySelector('#find-status').textContent.includes('Aportación recibida'));
  check(true,'comunidad: se envía una aportación ficticia');
  await page.goto(moderatorBase + '/revision.html');
  await page.locator('[data-review="published"]').first().click();
  await page.waitForTimeout(500);
  await page.goto(moderatorBase + '/#hallazgos');
  await page.waitForSelector('.find-card');
  check((await page.locator('#find-list').textContent()).includes('Hallazgo ficticio de prueba'),'comunidad: la aportación aprobada aparece en Hallazgos');
  await page.locator('.find-card [data-point^="community-"]').click();
  await page.waitForSelector('#detail:not([hidden])');
  check((await page.locator('#detail').textContent()).includes('Hallazgo ficticio de prueba'),'comunidad: el hallazgo aprobado se abre en el mapa');
  done();
  await context.close();
}

// Ampliación del 9 dic: datos, posiciones sobre la silueta, categoría «secret»,
// búsquedas, progreso y correcciones de fichas antiguas.
// Todas las fichas fijas: las de la primera carga más las de la ronda 3, que
// llegan con el catálogo (app.js las suma igual, con sumarRonda3).
async function fichasFijas() {
  const datos = await import('../src/data.js');
  return [...datos.entries,...datos.sumarRonda3(await import('../src/atlas-ronda3.js'))];
}

async function ampliacion(browser) {
  const {sources, groups} = await import('../src/data.js');
  const entries = await fichasFijas();
  const {ampliacion: filas, correcciones} = await import('../src/atlas-ampliacion.js');
  const nuevas = new Set(filas.map(([id]) => id));
  const byId = new Map(entries.map((entry) => [entry.id,entry]));
  const fichas = [...nuevas].map((id) => byId.get(id));
  // Lo visible por defecto («Sin spoilers» activado y «+18» oculto).
  const total = (type) => entries.filter((entry) => entry.type === type && (entry.capitulo ?? 1) <= 1 && !entry.spoiler && !entry.adulto).length;
  check(entries.length === 619 && fichas.length === 85 && fichas.every(Boolean) && byId.has('farm-fix') && new Set(entries.map((entry) => entry.id)).size === entries.length,
    `ampliación: 85 fichas nuevas sin ids repetidos y ninguna antigua borrada (${entries.length} en total con la ronda 3)`);
  check(fichas.every((entry) => entry.trust === 'reported' && entry.approx && !entry.mapped),'ampliación: todas las fichas nuevas quedan «Por contrastar» y como zona aproximada');
  const fuentes = fichas.filter((entry) => {
    const refs = [entry.source,...(entry.evidence ?? [])].map((key) => sources[key]);
    return refs.length < 2 || refs.some((ref) => !ref || (ref[1] !== null && !ref[1].startsWith('https://'))) || !refs.some((ref) => ref[1]);
  }).map((entry) => entry.id);
  check(!fuentes.length,`ampliación: cada ficha nueva lleva 2 fuentes con nombre y al menos un enlace https${fuentes.length ? ' → ' + fuentes.join(', ') : ''}`);
  const texto = fichas.map((entry) => entry.title + ' ' + entry.body).join(' ');
  // «St. Lucia» es el faro de Little Hardin Island, no la protagonista.
  check(!/(?<!St\. )lucia|jason|marihuana|droga|metanfetamina|dispar/i.test(texto),'ampliación: los textos nuevos no nombran a Lucia ni a Jason, ni drogas ni disparos');
  check(fichas.filter((entry) => entry.title.startsWith('Top Fun Drones')).every((entry) => entry.body.includes('Pendiente de confirmar en partida')),'ampliación: las furgonetas de Top Fun Drones avisan de que están pendientes de confirmar');
  const juntas = fichas.filter((entry) => entries.some((other) => other !== entry && Math.hypot(other.x - entry.x,other.y - entry.y) < 2)).map((entry) => entry.id);
  check(!juntas.length,`ampliación: ninguna ficha nueva cae encima de otra (≥ 2 unidades)${juntas.length ? ' → ' + juntas.join(', ') : ''}`);
  const fix = (id) => byId.get(id);
  check(fix('thirsty-wolf-safe').code === '1982' && fix('thirsty-wolf-safe').trust !== 'disputed' && fix('applesauce-bobcat').code === '360782','correcciones: Thirsty Wolf lleva 1982 y el Applesauce Bobcat, 360782');
  check(fix('key-phoenix').x === 680 && fix('key-phoenix').y === 584 && fix('key-phoenix').body.includes('más adelante en la historia')
    && fix('casa-guardia').x === 575 && fix('casa-guardia').approx && fix('jason-refugio').body.includes('se cierra al terminar el capítulo 1'),'correcciones: Penumbra FF en Vespucci Island con aviso, Casa Guardia junto a Little Cuba y aviso en la casa de Key Lento');
  check(['leaf-links','mount-hailes'].every((id) => fix(id).body.includes('golf de 18 hoyos')) && ['sahara-arena','fleeca-field','howe-dairy'].every((id) => fix(id).body.includes('WAiNK'))
    && Object.keys(correcciones).every((id) => byId.has(id)),'correcciones: golf de 18 hoyos en Leaf Links y Mount Hailes, y WAiNK en Sahara Arena, Fleeca Field y Howe Dairy');

  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'ampliación');
  await page.goto(base + '/#explorar');
  await page.reload();
  await page.waitForSelector('.map-point:not([hidden])');
  // Sobre la silueta de mapa.js: en tierra o junto a la costa (≤ 4 unidades).
  // El perro de la moto de agua está mar adentro a propósito.
  const agua = await page.evaluate(async (points) => {
    const {leonidaSvg} = await import('/mapa.js');
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-9999px;top:0';
    holder.innerHTML = leonidaSvg({id:'prueba-costa'});
    document.body.append(holder);
    const svg = holder.querySelector('svg');
    const land = svg.querySelector('.lm-land');
    const lakes = [...svg.querySelectorAll('.lm-water')];
    const point = svg.createSVGPoint();
    const inside = (node,x,y) => { point.x = x; point.y = y; return node.isPointInFill(point); };
    const onLand = (x,y) => inside(land,x,y) && !lakes.some((lake) => inside(lake,x,y));
    const coast = ([id,x,y]) => {
      for (let r = 0; r <= 20; r += .5) for (let a = 0; a < 360; a += 10) if (onLand(x + r * Math.cos(a * Math.PI / 180),y + r * Math.sin(a * Math.PI / 180))) return [id,r];
      return [id,99];
    };
    const far = points.map(coast).filter(([id,r]) => r > (id === 'cool-dog' ? 15 : 4));
    holder.remove();
    return far;
  },fichas.map((entry) => [entry.id,entry.x,entry.y]));
  check(!agua.length,`ampliación: las fichas nuevas caen en tierra o junto a la costa de la silueta${agua.length ? ' → ' + agua.map(([id,r]) => id + ' a ' + r).join(', ') : ''}`);

  const panel = await page.locator('#categories fieldset').filter({hasText:'Botín y secretos'}).locator('input[data-type="secret"]').count();
  await page.locator('#hide-all').click();
  await page.locator('#categories input[data-type="secret"]').check();
  const secretos = Number(await page.locator('#result-total').textContent());
  const ajenas = await page.evaluate((color) => [...document.querySelectorAll('#results .result')].filter((node) => !node.getAttribute('style').includes(color)).length,groups.secret.color);
  const numero = await page.locator('#categories label:has(input[data-type="secret"]) .category-number').textContent();
  check(panel === 1 && secretos === total('secret') && secretos > 0 && !ajenas && Number(numero) === secretos,`ampliación: el filtro «Secretos y encargos» del grupo «Botín y secretos» deja solo sus ${secretos} fichas`);
  await page.locator('#show-all').click();
  for (const [query,id,count] of [['Shirley','shirley-errands',2],['Love Fist','love-fist-shamal',2],['Top Fun','drones-tisha-wocka',11]]) {
    await page.locator('#search').fill(query);
    await page.waitForTimeout(150);
    const ids = await page.locator('#results .result').evaluateAll((nodes) => nodes.map((node) => node.dataset.id));
    check(ids.includes(id) && ids.length === count,`ampliación: buscar «${query}» encuentra ${ids.length} fichas (${ids.slice(0,3).join(', ')}…)`);
  }
  await page.locator('#search').fill('Shirley');
  await page.locator('#results [data-id="shirley-errands"]').click();
  await page.waitForSelector('#detail:not([hidden])');
  const ficha = page.locator('#detail');
  const linked = await ficha.locator('.entry-sources a.source').evaluateAll((nodes) => nodes.map((node) => node.href));
  check((await ficha.textContent()).includes('Secreto · Encargos · Capítulo 1') && (await ficha.locator('.trust-badge').textContent()) === 'Por contrastar'
    && (await ficha.textContent()).includes('Zona aproximada') && linked.length >= 1 && linked.every((href) => href.startsWith('https://'))
    && await ficha.locator('.entry-sources span.source').count() === 1,'ampliación: la ficha de Shirley es «Secreto», está «Por contrastar» y nombra sus fuentes');
  await ficha.locator('[data-action="visit"]').click();
  await page.waitForTimeout(200);
  const progreso = await page.locator('#progress-groups .progress-item').filter({hasText:'Secretos y encargos'}).textContent();
  check(progreso.includes(`1 / ${total('secret')}`),`ampliación: «Mi partida» cuenta los secretos encontrados (${progreso.trim().replace(/\s+/g,' ')})`);
  await page.locator('#search').fill('Top Fun Drones Tisha');
  await page.locator('#results [data-id="drones-tisha-wocka"]').click();
  const drones = await ficha.locator('.entry-sources a.source').evaluateAll((nodes) => nodes.map((node) => node.href));
  check(drones.length === 2 && drones.every((href) => href.startsWith('https://')) && (await ficha.textContent()).includes('Pendiente de confirmar en partida'),'ampliación: una furgoneta de drones enlaza sus 2 fuentes https y avisa de que falta confirmarla');
  await page.locator('#search').fill('Thirsty Wolf caja');
  await page.locator('#results [data-id="thirsty-wolf-safe"]').click();
  const reveal = ficha.locator('[data-action="code"]',{hasText:'Mostrar código'});
  if (await reveal.count()) await reveal.click();
  check((await ficha.locator('.code').textContent()) === '1982','correcciones: la ficha de Thirsty Wolf ya enseña la combinación 1982');
  await page.locator('#search').fill('Final Flush');
  await page.locator('#results [data-id="final-flush"]').click();
  if (await reveal.count()) await reveal.click();
  check((await ficha.locator('.code-wrap').textContent()).includes('Respuesta') && (await ficha.locator('.code').textContent()) === '00-00-02','ampliación: The Final Flush muestra «Respuesta 00-00-02» en lugar de «Combinación»');
  await page.locator('#search').fill('');
  await page.locator('[data-action="close"]').first().click();
  await page.locator('#reset-map').click();
  await page.waitForTimeout(2800);
  await page.screenshot({path:shot('mapa-ampliado.png')});
  await page.goto(base + '/#regiones');
  await page.reload();
  await page.locator('#districts [data-region-page="leonida-keys"]').click();
  await page.waitForSelector('#region-page:not([hidden])');
  await page.waitForSelector('html[data-catalogo="listo"]');
  const region = await page.locator('#region-page .region-stat').filter({hasText:'Secretos y encargos'}).textContent();
  const enCayos = entries.filter((entry) => entry.region === 'Leonida Keys' && entry.type === 'secret' && (entry.capitulo ?? 1) <= 1 && !entry.adulto).length;
  check(region.includes(String(enCayos)),`ampliación: la página de Leonida Keys cuenta sus ${enCayos} secretos`);
  done();
  await context.close();
}

// Ronda 3 (14 dic): 362 fichas nuevas, ninguna «Confirmado», todas con fuentes
// y capítulo; y el catálogo de armas, vehículos y aeronaves que se suma al mapa.
async function ronda3() {
  const {sources} = await import('../src/data.js');
  const entries = await fichasFijas();
  const {entries: primeraCarga} = await import('../src/data.js');
  check(!primeraCarga.some((entry) => entry.source?.startsWith('r3')) && primeraCarga.length < entries.length,`ronda 3: sus fichas no entran en la primera carga (${primeraCarga.length} de ${entries.length}); llegan con el catálogo`);
  const {ronda3: filas,retiradas,correccionesRonda3} = await import('../src/atlas-ronda3.js');
  const {fichasCatalogo,catalogoSources,armas,vehiculos} = await import('../src/catalogo.js');
  const byId = new Map(entries.map((entry) => [entry.id,entry]));
  const fichas = filas.map(([id]) => byId.get(id));
  check(filas.length === 362 && fichas.every(Boolean) && retiradas.every((id) => !byId.has(id)) && Object.keys(correccionesRonda3).every((id) => byId.has(id)),
    `ronda 3: 362 fichas nuevas, ${retiradas.length} retirada y ${Object.keys(correccionesRonda3).length} correcciones aplicadas`);
  check(fichas.every((entry) => ['reported','single'].includes(entry.trust) && entry.approx),'ronda 3: ninguna ficha nueva sale como «Confirmado»; son «Probable» o «una fuente» y zona aproximada');
  const sinFuente = fichas.filter((entry) => [entry.source,...(entry.evidence ?? [])].some((key) => !sources[key]) || (entry.trust === 'reported' && 1 + (entry.evidence?.length ?? 0) < 2)).map((entry) => entry.id);
  check(!sinFuente.length,`ronda 3: cada ficha nombra fuentes que existen (2 si es «Probable»)${sinFuente.length ? ' → ' + sinFuente.slice(0,5).join(', ') : ''}`);
  const todas = {...sources,...catalogoSources};
  const ids = new Set(entries.map((entry) => entry.id));
  const nuevas = fichasCatalogo.filter(([id]) => !ids.has(id));
  const rotas = nuevas.filter(([,,,,,,,source,options = {}]) => [source,...(options.fuentes ?? [])].filter(Boolean).some((key) => !todas[key])).map(([id]) => id);
  check(nuevas.length > 200 && !rotas.length,`catálogo: ${nuevas.length} fichas de armas, vehículos y aeronaves se suman al mapa con fuentes válidas${rotas.length ? ' → ' + rotas.slice(0,5).join(', ') : ''}`);
  const enlazadas = [...armas,...vehiculos].filter((item) => item.ficha && !ids.has(item.ficha) && !fichasCatalogo.some(([id]) => id === item.ficha)).map((item) => item.id);
  check(!enlazadas.length,`catálogo: todo «Ver en el mapa» apunta a una ficha que existe${enlazadas.length ? ' → ' + enlazadas.slice(0,5).join(', ') : ''}`);
  check([...armas,...vehiculos].every((item) => item.fuentes?.length && Number.isFinite(item.capitulo ?? 1)),`catálogo: ${armas.length} armas y ${vehiculos.length} vehículos, todos con fuentes y capítulo`);
  // Vehículos: en el mapa solo los destacados con 2 fuentes; los de 1 fuente
  // quedan en el catálogo sin ubicación, y cada uno con un detalle propio.
  const destacadas = fichasCatalogo.filter(([,type,,,,,,,options = {}]) => type === 'vehicle' && options.subtype?.startsWith('Destacado'));
  const flojas = destacadas.filter(([,,,,,,,,options]) => options.trust === 'single' || (options.fuentes?.length ?? 1) < 2).map(([id]) => id);
  const destacados = vehiculos.filter((item) => item.tipo === 'destacado');
  const sinMapa = destacados.filter((item) => item.unaFuente && item.ficha).map((item) => item.id);
  check(!flojas.length && !sinMapa.length,`vehículos: en el mapa solo los ${destacadas.length} destacados con 2 fuentes; los ${destacados.filter((item) => item.unaFuente).length} de 1 fuente quedan sin ubicación${[...flojas,...sinMapa].length ? ' → ' + [...flojas,...sinMapa].slice(0,5).join(', ') : ''}`);
  const veces = new Map();
  for (const item of destacados) veces.set(item.detalle,(veces.get(item.detalle) ?? 0) + 1);
  const repetido = Math.max(...veces.values());
  const plantilla = destacados.filter((item) => /^(Aparcado en la zona|Sin ubicación en la fuente)/.test(item.detalle)).map((item) => item.id);
  check(repetido <= 3 && !plantilla.length,`vehículos: los ${destacados.length} destacados tienen detalle propio (${veces.size} textos distintos; ninguno se repite más de ${repetido} veces)`);
  // Capítulo y +18 coherentes: el elemento del catálogo, su ficha del mapa y,
  // si es botín de una operación ilegal, la operación (capítulo 2 y +18).
  const {ficha} = await import('../src/data.js');
  const {emisoras} = await import('../src/radio.js');
  const mapa = new Map([...fichasCatalogo.map((fila) => [fila[0],ficha(fila)]),...entries.map((entry) => [entry.id,entry])]);
  const igual = (item,entry) => (item.capitulo ?? 1) === entry.capitulo && Boolean(item.adulto) === entry.adulto;
  const distintos = [...armas,...vehiculos,...emisoras].filter((item) => {
    const entry = mapa.get(item.ficha ?? item.id);
    return entry && (item.ficha || emisoras.includes(item)) && !igual(item,entry);
  }).map((item) => item.id);
  check(!distintos.length,`catálogo: cada arma, vehículo o emisora con ficha lleva su mismo capítulo y +18${distintos.length ? ' → ' + distintos.slice(0,5).join(', ') : ''}`);
  const ilegal = /operaci[oó]n ilegal/i;
  const operaciones = entries.filter((entry) => entry.id.startsWith('op-'));
  const capOp = Math.min(...operaciones.map((entry) => entry.capitulo));
  const botin = [...armas.filter((item) => ilegal.test(item.detalle)),...vehiculos.filter((item) => ilegal.test(item.detalle)),
    ...[...mapa.values()].filter((entry) => !entry.id.startsWith('op-') && ilegal.test(entry.body))];
  const sueltos = botin.filter((item) => (item.capitulo ?? 1) < capOp || !item.adulto).map((item) => item.id);
  check(operaciones.length && operaciones.every((entry) => entry.adulto) && botin.length >= 52 && !sueltos.length,
    `catálogo: el botín de las operaciones ilegales (${botin.length}) hereda su capítulo ${capOp} y +18${sueltos.length ? ' → ' + sueltos.slice(0,5).join(', ') : ''}`);
}

// Filtros de contenido con tres fichas ficticias inyectadas solo en la prueba
// (no están en los datos): capítulo 3, +18 y una con una sola fuente.
const fichasPrueba = `
entries.push(
  ficha(['prueba-capitulo-3','secret','Ficha de prueba del capítulo 3','Vice City',600,650,'Ficha ficticia para la prueba.','safeGuide',{capitulo:3}]),
  ficha(['prueba-adulto','place','Ficha de prueba para adultos','Vice City',612,656,'Ficha ficticia para la prueba.',undefined,{adulto:true,fuentes:['safeGuide','arms']}]),
  ficha(['prueba-una-fuente','activity','Ficha de prueba con una fuente','Vice City',624,662,'Ficha ficticia para la prueba.',undefined,{fuentes:['safeGuide']}])
);`;

async function contenido(browser, {storageRoto = false} = {}) {
  const label = storageRoto ? 'contenido sin localStorage' : 'contenido';
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  if (storageRoto) await context.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Almacenamiento lleno'); }; });
  await context.route('**/data.js',async (route) => {
    const response = await route.fetch();
    await route.fulfill({response,body:(await response.text()) + fichasPrueba});
  });
  const page = await context.newPage();
  const done = watch(page,label);
  const ids = async () => {
    await page.locator('#search').fill('Ficha de prueba');
    await page.waitForTimeout(150);
    return page.locator('#results .result').evaluateAll((nodes) => nodes.map((node) => node.dataset.id).sort());
  };
  // Lo que debería verse, contado en la propia página (datos + catálogo + fichas de prueba).
  const contar = (safe,adult,type) => page.evaluate(async ([safe,adult,type]) => {
    const {entries: todas} = await import('/data.js');
    return todas.filter((entry) => entry.type !== 'community' && (!type || entry.type === type) && (!safe || (!entry.spoiler && (entry.capitulo ?? 1) <= 1)) && (adult || !entry.adulto)).length;
  },[safe,adult,type]);
  const inicio = async () => {
    await page.goto(base + '/');
    await inicioListo(page);
    await page.waitForFunction(() => !document.querySelector('#inicio-cifras').textContent.includes('—'),null,{timeout:8000}).catch(() => {});
    const cifras = (await page.locator('#inicio-cifras strong').allTextContents()).map(numero);
    await page.goto(base + '/#explorar');
    await page.waitForSelector('html[data-catalogo="listo"] .map-point');
    return cifras;
  };
  const {armas} = await import('../src/catalogo.js');
  const armasVisibles = (safe,adult) => armas.filter((item) => (!safe || (item.capitulo ?? 1) <= 1) && (adult || !item.adulto)).length;
  const [total0,armas0] = await inicio();
  const secretos = await contar(true,false,'secret');
  const panel0 = Number(await page.locator('#categories label:has(input[data-type="secret"]) .category-number').textContent());
  const esperado0 = await contar(true,false);
  check(JSON.stringify(await ids()) === '["prueba-una-fuente"]' && total0 === esperado0 && panel0 === secretos && armas0 === armasVisibles(true,false)
    && await page.locator('#spoiler').getAttribute('aria-pressed') === 'true' && await page.locator('#adult').getAttribute('aria-pressed') === 'false',
    `${label}: por defecto no se ven las fichas de capítulo 3 ni las +18, ni cuentan en el inicio y el panel (${total0} fichas, ${armas0} armas)`);
  if (!storageRoto) {
    await page.locator('#results [data-id="prueba-una-fuente"]').click();
    check((await page.locator('#detail .trust-badge').textContent()) === 'Pendiente de verificación · 1 fuente','contenido: una ficha con una sola fuente sale «Pendiente de verificación · 1 fuente»');
  }

  await page.locator('#spoiler').click();
  await page.locator('#search').fill('');
  const panel1 = Number(await page.locator('#categories label:has(input[data-type="secret"]) .category-number').textContent());
  const global1 = await page.locator('#progress-global').textContent();
  const spoilers = await ids();
  const area = await page.locator('#results [data-id="prueba-capitulo-3"] .result-area').textContent();
  await page.locator('#results [data-id="prueba-capitulo-3"]').click();
  const badge = await page.locator('#detail .content-badge').allTextContents();
  check(spoilers.includes('prueba-capitulo-3') && !spoilers.includes('prueba-adulto') && area.includes('Capítulo 3 · contiene spoilers')
    && JSON.stringify(badge) === '["Capítulo 3 · contiene spoilers"]' && panel1 === await contar(false,false,'secret') && global1.includes(`de ${await contar(false,false)}`),
    `${label}: al desactivar «Sin spoilers» sale la ficha de capítulo 3 con «Capítulo 3 · contiene spoilers» y entra en los recuentos (panel ${panel1}, ${global1.trim().replace(/\s+/g,' ')})`);
  await page.locator('#detail [data-action="visit"]').click();

  await page.locator('#adult').click();
  const dialog = page.locator('#adult-dialog');
  const aviso = await dialog.isVisible() && (await dialog.textContent()).includes('Contenido para mayores de 18: lugares con drogas, contenido sexual o violencia del juego');
  await dialog.locator('.outline[data-close-dialog]').click();
  await page.waitForTimeout(100);
  const foco = await page.evaluate(() => document.activeElement?.id ?? '');
  const cancelado = await page.locator('#adult').getAttribute('aria-pressed') === 'false' && !(await ids()).includes('prueba-adulto');
  check(aviso && cancelado && foco === 'adult',`${label}: la primera vez «+18» pide confirmación con el aviso, y al cancelar sigue oculto y el foco vuelve al botón (foco en #${foco})`);
  await page.locator('#adult').click();
  await dialog.locator('#adult-confirm').click();
  const adultos = await ids();
  await page.locator('#results [data-id="prueba-adulto"]').click();
  const adultBadge = await page.locator('#detail .content-badge').allTextContents();
  check(adultos.length === 3 && await page.locator('#adult').getAttribute('aria-pressed') === 'true' && await page.locator('#adult-toggle').isChecked()
    && JSON.stringify(adultBadge) === '["+18"]' && (await page.locator('#progress-global').textContent()).includes(`1 de ${await contar(false,true)}`),
    `${label}: tras confirmar, «+18» muestra la ficha para adultos con su etiqueta y la suma al progreso`);

  if (storageRoto) {
    check(true,`${label}: los interruptores funcionan aunque el navegador no deje guardar`);
  } else {
    await page.reload();
    await page.waitForSelector('.map-point:not([hidden])');
    const stored = await page.evaluate(() => [localStorage.getItem('gta6espa-atlas:adult'),localStorage.getItem('gta6espa-atlas:hideSpoilers')]);
    check(JSON.stringify(stored) === '["true","false"]' && (await ids()).length === 3 && !(await dialog.isVisible())
      && await page.locator('#adult').getAttribute('aria-pressed') === 'true' && await page.locator('#spoiler').getAttribute('aria-pressed') === 'false',
      'contenido: tras recargar se recuerdan «+18» y «Spoilers visibles» sin volver a pedir confirmación');
    await page.locator('.more-filters summary').click();
    await page.locator('#adult-toggle').uncheck();
    const sinAdultos = await ids();
    await page.locator('#adult-toggle').check();
    const otraVez = !(await dialog.isVisible()) && (await ids()).length === 3;
    await page.locator('#spoiler-toggle').check();
    const conSpoilers = await ids();
    const global2 = await page.locator('#progress-global').textContent();
    const progreso = await page.locator('#progress-groups .progress-item').filter({hasText:'Secretos y encargos'}).textContent();
    check(!sinAdultos.includes('prueba-adulto') && otraVez && JSON.stringify(conSpoilers) === '["prueba-adulto","prueba-una-fuente"]'
      && global2.includes(`0 de ${await contar(true,true)}`) && progreso.includes(`0 / ${await contar(true,true,'secret')}`),
      `contenido: «Más filtros» repite los dos interruptores y «X de Y encontrados» solo cuenta lo visible (${global2.trim().replace(/\s+/g,' ')}; esperado ${await contar(true,true)})`);
    await page.screenshot({path:shot('filtros-contenido.png')});
    // Los mismos interruptores filtran los catálogos y el buscador global.
    const buscarArma = async () => {
      await page.goto(base + '/');
      await page.waitForSelector('#inicio-cifras li');
      await page.locator('#buscar-todo').fill('cold war 556');
      await page.waitForFunction(() => !document.querySelector('#buscar-resultados').textContent.includes('Buscando'),null,{timeout:8000}).catch(() => {});
      await page.waitForTimeout(300);
      return /Cold War 556/i.test((await page.locator('#buscar-resultados [role="option"]').allTextContents()).join(' '));
    };
    const conAdultos = await buscarArma();
    await page.goto(base + '/#armas');
    await page.waitForSelector('#armas .item-card');
    const armas1 = numero(await page.locator('#armas [data-cat-recuento]').textContent());
    check(!conAdultos && armas1 === armasVisibles(true,true),`contenido: con «Sin spoilers», el buscador global no enseña un arma del capítulo 3 y el catálogo cuenta ${armas1} armas`);
    await page.evaluate(() => localStorage.setItem('gta6espa-atlas:hideSpoilers','false'));
    const sinFiltro = await buscarArma();
    await page.goto(base + '/#armas');
    await page.reload();
    await page.waitForSelector('#armas .item-card');
    const armas2 = numero(await page.locator('#armas [data-cat-recuento]').textContent());
    check(sinFiltro && armas2 === armasVisibles(false,true),`contenido: sin «Sin spoilers» aparecen en el buscador y en el catálogo (${armas2} armas)`);
  }
  done();
  await context.close();
}

// Movimiento reducido: sin animaciones de vista ni vuelos de cámara.
async function reducedMotion(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page = await context.newPage();
  const done = watch(page,'movimiento reducido');
  await page.goto(base + '/');
  await page.waitForSelector('#inicio-cifras li');
  await page.locator('#accesos [data-acceso="armas"]').click();
  await page.waitForSelector('#armas .item-card');
  const animaciones = await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running').length);
  check(animaciones === 0,`movimiento reducido: cambiar de vista no anima nada (${animaciones} animaciones)`);
  await page.goto(base + '/#explorar');
  await page.waitForSelector('.map-point:not([hidden])');
  const box = await page.locator('#viewport').boundingBox();
  const z0 = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('#world')).transform).a);
  await page.mouse.move(box.x + box.width / 2,box.y + box.height / 2);
  await page.mouse.wheel(0,-240);
  await page.waitForTimeout(40);
  const z1 = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('#world')).transform).a);
  await page.waitForTimeout(400);
  const z2 = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('#world')).transform).a);
  check(z1 > z0 && Math.abs(z2 - z1) < 1e-6,'movimiento reducido: el zoom salta al destino sin animación');
  done();
  await context.close();
}

const servers = [await serve(4176)];
servers.push(await serve(4177,true));
servers.push(await serve(4178,false,true));
const base = 'http://127.0.0.1:4176';
const moderatorBase = 'http://127.0.0.1:4177';
const fallbackBase = 'http://127.0.0.1:4178';
const browser = await chromium.launch();
try {
  for (const [mobile,viewport] of [[false,{width:1440,height:900}],[true,{width:390,height:844}]]) {
    const context = await browser.newContext({viewport,...(mobile ? {isMobile:true,hasTouch:true,deviceScaleFactor:2} : {})});
    const page = await context.newPage();
    const done = watch(page,mobile ? 'móvil' : 'escritorio');
    await inicio(page,mobile);
    if (!mobile) {
      await keyboard(page);
      await buscador(page);
      await motor(page);
    }
    await catalogos(page,mobile);
    await emisoras(page,mobile);
    await personajes(page,mobile);
    await mapFlow(page,mobile);
    done();
    await context.close();
  }
  for (const [viewport,label] of [[{width:1440,height:900},'1440×900'],[{width:768,height:1024},'768×1024'],[{width:390,height:844},'390×844'],[{width:360,height:800},'360×800']]) {
    await overflow(browser,viewport,label);
  }
  await mapaDesdeInicio(browser);
  await reducedMotion(browser);
  await ronda3();
  await ampliacion(browser);
  await contenido(browser);
  await contenido(browser,{storageRoto:true});
  if (withMedia) {
    await photos(browser,false);
    await photos(browser,true);
  } else console.log('AVISO sin dist/medios: se omiten las pruebas de fotos reales (ejecuta `npm run imagenes` y `npm run build`)');
  if (withMedia) await alteredMedia(browser);
  await fallback(browser);
  await firstLoad(browser,'/');
  await firstLoad(browser,'/#explorar');
  await community(browser);
} catch (error) {
  check(false,'error inesperado: ' + error.message);
} finally {
  await browser.close();
  servers.forEach((server) => server.kill());
}
console.log(`\n${passed.length} comprobaciones correctas, ${failures.length} fallidas. Capturas en ${out}`);
process.exit(failures.length ? 1 : 0);
