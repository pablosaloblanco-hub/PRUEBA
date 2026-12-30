// Comprobación de los flujos principales con Playwright (Chromium).
// Arranca tres vistas locales propias (normal, con moderación simulada y sin
// capturas), recorre el inicio, el buscador, los catálogos, las emisoras, los
// personajes, el mapa, las fichas, las rutas, las guías y la comunidad
// en 1440×900 y 390×844, y guarda capturas en CAPTURAS (por defecto, en el
// directorio temporal del sistema). Con wrangler instalado (`npm install`),
// sirve además la compilación de Cloudflare sin comunidad con `wrangler dev`
// y la recorre a 1280, 768 y 360 px. También vigila que ningún arma ni vehículo
// salga repetido en el mapa y los enlaces antiguos. Uso: npm run comprobar
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.env.CAPTURAS || join(tmpdir(),'atlas-comprobar');
mkdirSync(out,{recursive:true});
const shot = (name) => join(out,name);
const failures = [];
const passed = [];

// El buscador filtra 150 ms después de la última tecla, con aria-busy en la
// lista mientras espera: las pruebas esperan a que acabe.
async function buscarEn(page, texto) {
  await page.locator('#search').fill(texto);
  await page.waitForSelector('#results:not([aria-busy])',{state:'attached'});
}

function check(condition, message) {
  (condition ? passed : failures).push(message);
  console.log(`${condition ? 'OK ' : 'ERR'} ${message}`);
}

// Las capturas oficiales solo existen si se ha ejecutado `npm run imagenes`.
const withMedia = existsSync(new URL('../dist/medios/medios.json',import.meta.url));
// El mapa en teselas, si se ha ejecutado `npm run mapa:juego` (el del juego) o
// `npm run mapa` (el póster, de reserva): web/medios, fuera de git. El crédito,
// el aviso, el enlace del pie, el nivel de fondo y el color del mar dependen de
// cuál de los dos haya.
const withMap = existsSync(new URL('../medios/mapa.json',import.meta.url));
const mapaIndice = withMap ? JSON.parse(readFileSync(new URL('../medios/mapa.json',import.meta.url),'utf8')) : null;
const creditoJuego = 'Mapa: Rockstar Games · vía GTAVIMap';
const mapaJuego = mapaIndice?.credito === creditoJuego;
const mapCredit = mapaJuego ? creditoJuego : 'Mapa: Rockstar Games';
const mapNotice = `${mapCredit} · Cuenta fan · No oficial`;
const mapLink = mapaJuego ? ['https://jeanropke.github.io/GTAVIMap/','Mapa del juego en GTAVIMap'] : ['https://www.rockstargames.com/VI/media/artwork-wallpapers','Mapa oficial en Rockstar Games'];
// Fondo: el nivel más detallado de 16 teselas o menos (z = 2, 12 teselas, en los dos).
const fondoMapa = mapaIndice?.niveles.filter((nivel) => nivel.columnas * nivel.filas <= 16).at(-1);
const fondoZ = fondoMapa?.z ?? 2;
const fondoTeselas = fondoMapa ? fondoMapa.columnas * fondoMapa.filas : 12;
// Nivel más detallado (el que se pide al 2000 %) y total de teselas de día.
const nivelMax = mapaIndice?.niveles.at(-1).z ?? 4;
const totalTeselas = mapaIndice?.niveles.reduce((suma,nivel) => suma + nivel.columnas * nivel.filas,0) ?? 0;
// Mar fuera del mapa (--mar-oficial): el del póster o el del mapa del juego, de
// día y de noche (relleno de mapa-juego.py).
const marDia = mapaJuego ? 'rgb(84, 156, 180)' : 'rgb(2, 166, 195)';
const marNoche = mapaJuego && mapaIndice?.noche ? 'rgb(39, 41, 98)' : marDia;
const ownMapNotice = 'Mapa esquemático de diseño propio · Cuenta fan · No oficial';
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

// Compilación de Cloudflare (--sin-comunidad) en `wrangler dev`, el runtime
// local de Cloudflare, con los recursos de una copia temporal de dist/: las
// vistas locales de arriba vuelven a compilar dist/ con comunidad. Sin red:
// CLOUDFLARE_CF_FETCH_ENABLED=false evita la descarga de Request.cf.
const root = fileURLToPath(new URL('..',import.meta.url));
const wrangler = join(root,'node_modules/wrangler/bin/wrangler.js');
const cloudflareDist = join(tmpdir(),'atlas-cloudflare-dist');
const wranglerEnv = {...process.env,WRANGLER_SEND_METRICS:'false',WRANGLER_HIDE_BANNER:'true',CLOUDFLARE_CF_FETCH_ENABLED:'false'};

function serveCloudflare(port) {
  execFileSync(process.execPath,['scripts/build.mjs','--sin-comunidad'],{cwd:root});
  rmSync(cloudflareDist,{recursive:true,force:true});
  cpSync(join(root,'dist'),cloudflareDist,{recursive:true});
  return new Promise((resolve,reject) => {
    const child = spawn(process.execPath,[wrangler,'dev','--assets',cloudflareDist,'--ip','127.0.0.1','--port',String(port),'--show-interactive-dev-session=false'],
      {cwd:root,env:wranglerEnv,detached:true,stdio:['ignore','pipe','pipe']});
    let log = '';
    const timer = setTimeout(() => {
      try { process.kill(-child.pid); } catch {}
      reject(new Error('wrangler dev no arrancó en 90 s: ' + log.slice(-400)));
    },90000);
    const read = (data) => {
      if (log.length < 20000) log += data;
      if (log.includes('Ready on')) { clearTimeout(timer); resolve(child); }
    };
    child.stdout.on('data',read);
    child.stderr.on('data',read);
    child.on('exit',(code) => reject(new Error('wrangler dev terminó con código ' + code + ': ' + log.slice(-400))));
  });
}

// `wrangler deploy --dry-run` compila el Worker y lee wrangler.jsonc sin publicar nada.
function dryRun() {
  // Valida la compilación que se publica (sin comunidad), no la local con comunidad.
  execFileSync(process.execPath,['scripts/build.mjs','--sin-comunidad'],{cwd:root});
  const outdir = join(tmpdir(),'atlas-wrangler-dry-run');
  rmSync(outdir,{recursive:true,force:true});
  try {
    const output = execFileSync(process.execPath,[wrangler,'deploy','--dry-run','--outdir',outdir],{cwd:root,env:wranglerEnv,encoding:'utf8',stdio:['ignore','pipe','pipe']});
    check(output.includes('env.ASSETS') && output.includes('--dry-run: exiting now') && existsSync(join(outdir,'worker.js')),'cloudflare: `wrangler deploy --dry-run` compila el Worker «atlas» con el binding ASSETS sin publicar');
  } catch (error) {
    check(false,'cloudflare: `wrangler deploy --dry-run` falla → ' + String(error.stderr || error.message).slice(-400));
  }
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
  const visibles = (lista) => lista.filter((item) => !item.spoiler && (item.capitulo ?? 1) <= 1 && !item.adulto).length;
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
  // Sueltos son los pines de las fichas y los círculos de las capas de GTAVIMap.
  const icono = await page.locator('#markers .map-point:is(.pin,.dato) svg').count();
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
  // Un grupo que se vea: los que caen bajo los botones de zoom están ocultos.
  await page.locator('#markers .map-point.cluster:not([hidden])').first().click();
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
  if (withMap) {
    // Con el mapa oficial, el póster en teselas sustituye al SVG y al relieve.
    const official = await page.waitForFunction(([z,n]) => [...document.querySelectorAll(`.map-tiles img[data-z="${z}"]`)].filter((img) => img.complete && img.naturalWidth > 0).length === n,
      [fondoZ,fondoTeselas],{timeout:10000}).then(() => true,() => false);
    check(official && await page.locator('#viewport.official-map').count() === 1,`${label}: el mapa dibuja el mapa de Leonida en teselas (fondo z = ${fondoZ} cargado)`);
    await page.waitForTimeout(600);
    check(await page.locator('#world canvas.map-terrain').count() === 0 && !(await page.locator('#world > svg').first().isVisible()),`${label}: con el mapa oficial no se pinta el relieve ni el SVG propio`);
  } else {
    check(await page.locator('.map-art .lm-land').count() > 0,`${label}: el mapa dibuja la silueta de Leonida`);
    await page.waitForTimeout(600);
    check(await page.locator('#world.terrain-ready canvas.map-terrain').count() === 1,`${label}: el relieve se pinta una vez en un canvas bajo carreteras y etiquetas`);
  }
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

  await buscarEn(page,'Vice Beach');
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
  await buscarEn(page,'Vice Beach');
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
    await buscarEn(page,'Vice City');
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
    await buscarEn(page,'Vice Beach');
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
  await page.waitForFunction(() => document.querySelector('#world.terrain-ready canvas.map-terrain'),null,{timeout:10000}).catch(() => {});
  check(await page.locator('.map-tiles').count() === 0 && await page.locator('#world > svg.layers-top').isVisible()
    && await page.locator('#world.terrain-ready canvas.map-terrain').count() === 1,'sin mapa oficial: el mapa usa la cartografía SVG propia y el relieve');
  check(await page.locator('#map-credit').isHidden() && (await page.locator('.map-meta').textContent()).includes(ownMapNotice)
    && (await page.locator('.panel-notice').textContent()).includes('Mapa esquemático de diseño propio.'),'sin mapa oficial: el pie del mapa dice «Mapa esquemático de diseño propio» y no hay crédito de Rockstar');
  await page.screenshot({path:shot('sin-fotos-mapa.png')});
  done();
  await context.close();
}

// Lectura de mapa.json, con o sin web/medios (el índice se simula): mientras
// se lee no se ven los rótulos propios sobre el mar vacío ni el pie «Mapa
// esquemático…», y la validación rechaza índices con demasiadas teselas.
const mapIndex = (tesela, medidas) => ({version:1,base:'/medios/mapa-63e1ce59/',tesela,formato:'webp',mundo:{left:29,top:30,width:818,height:1139},
  credito:creditoJuego,fuente:'https://jeanropke.github.io/GTAVIMap/',niveles:medidas.map(([ancho,alto],z) => ({z,ancho,alto,columnas:Math.ceil(ancho / tesela),filas:Math.ceil(alto / tesela)}))});
const ownMapState = (page) => page.evaluate(() => ({
  pending:document.querySelector('#viewport').classList.contains('map-pending'),
  official:document.querySelector('#viewport').classList.contains('official-map'),tiles:document.querySelectorAll('.map-tiles').length,
  svg:[...document.querySelectorAll('#world > svg')].some((node) => getComputedStyle(node).display !== 'none'),
  terrain:document.querySelectorAll('#world canvas.map-terrain').length,
  labels:getComputedStyle(document.querySelector('#map-labels')).display,
  shownLabels:[...document.querySelectorAll('#map-labels .map-label')].filter((node) => !node.hidden).length,
  credit:document.querySelector('#map-credit').hidden,
  meta:document.querySelector('.map-meta [data-map-source]').textContent,notice:document.querySelector('.panel-notice').textContent
}));

async function mapLoading(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await context.route('**/medios/mapa.json',async (route) => {
    await held;
    await route.fulfill({status:404,contentType:'text/plain',body:'No encontrado'});
  });
  const page = await context.newPage();
  const done = watch(page,'mapa en carga');
  await page.goto(base + '/#explorar');
  await page.waitForSelector('.map-point');
  await page.waitForTimeout(400);
  const pending = await ownMapState(page);
  check(pending.pending && pending.labels === 'none' && !pending.svg && !pending.terrain,
    `mapa en carga: mientras se lee mapa.json no se ven el SVG propio, el relieve ni los rótulos de región (rótulos: ${pending.labels})`);
  check(pending.meta === 'Cuenta fan · No oficial' && !/esquemático|Mapa:/.test(pending.notice) && pending.credit,
    `mapa en carga: el pie dice solo «Cuenta fan · No oficial», sin «esquemático» ni crédito del mapa («${pending.meta}»)`);
  await page.screenshot({path:shot('mapa-en-carga.png')});
  release();
  await page.waitForSelector('#viewport:not(.map-pending)');
  await page.waitForFunction(() => document.querySelector('#world.terrain-ready canvas.map-terrain'),null,{timeout:10000}).catch(() => {});
  const failed = await ownMapState(page);
  check(failed.labels !== 'none' && failed.shownLabels > 0 && failed.svg && failed.terrain === 1,
    `mapa en carga: si mapa.json falla, vuelven el SVG propio, el relieve y los rótulos (${failed.shownLabels} visibles)`);
  check(failed.meta === ownMapNotice && failed.notice.includes('Mapa esquemático de diseño propio.') && failed.credit,
    `mapa en carga: si mapa.json falla, el pie vuelve a «${ownMapNotice}»`);

  // Validación de mapa.json con variantes del índice real (z = 0…4, teselas de 512).
  const real = [[337,469],[673,938],[1345,1876],[2690,3752],[5379,7503]];
  const incoherent = mapIndex(512,real);
  incoherent.niveles[4].columnas = 12;
  // Mapa del juego (23/12): un nivel más, de unos 9.500 × 13.300 px (494 teselas de 512).
  const juego = [...real,[9500,13228]];
  // Variante nocturna opcional: misma forma que base y niveles, en otra carpeta.
  const conNoche = (noche) => ({...mapIndex(512,real),noche});
  const nocheBuena = {base:'/medios/mapa-0a1b2c3d/',niveles:mapIndex(512,real).niveles};
  const cases = {
    'índice real':[mapIndex(512,real),true],
    'teselas de 1024 y un nivel de 368':[mapIndex(1024,[[1345,1876],[16384,22814]]),true],
    'mapa del juego con un nivel de 494':[mapIndex(512,juego),true],
    'teselas de 256 y un nivel de 660':[mapIndex(256,real),true],
    'teselas de 256 y un nivel de 1976':[mapIndex(256,juego),false],
    'nivel de 16384 px con teselas de 128 (22.912)':[mapIndex(128,[[16384,22814]]),false],
    'teselas de 2048':[mapIndex(2048,real),false],
    'nivel de 16384 px con teselas de 512 (1440)':[mapIndex(512,[[337,469],[16384,22814]]),false],
    'sin nivel de fondo de ≤ 16 teselas':[mapIndex(512,[[2690,3752],[5379,7503]]),false],
    'columnas que no cuadran con el ancho':[incoherent,false],
    // Créditos: solo los dos orígenes conocidos, cada uno con su fuente.
    'póster con «Mapa: Rockstar Games»':[{...mapIndex(512,real),credito:'Mapa: Rockstar Games',fuente:'https://www.rockstargames.com/VI/media/artwork-wallpapers'},true],
    'sin crédito':[{...mapIndex(512,real),credito:undefined},false],
    'crédito distinto':[{...mapIndex(512,real),credito:'Mapa: GTAVIMap'},false],
    'crédito del juego con la fuente del póster':[{...mapIndex(512,real),fuente:'https://www.rockstargames.com/VI/media/artwork-wallpapers'},false],
    'póster con otra fuente':[{...mapIndex(512,real),credito:'Mapa: Rockstar Games',fuente:'https://example.com/'},false]
  };
  const nocheCases = {
    'con variante nocturna':[conNoche(nocheBuena),'noche'],
    'variante nocturna en otra ruta':[conNoche({...nocheBuena,base:'/fotos/noche/'}),'sin noche'],
    'variante nocturna sin fondo de ≤ 16':[conNoche({...nocheBuena,niveles:mapIndex(512,[[2690,3752]]).niveles}),'sin noche'],
    'sin variante nocturna':[mapIndex(512,real),'sin noche']
  };
  const results = await page.evaluate(async ([list,noches]) => {
    const {validarMapa} = await import('/mapa-oficial.js');
    return [Object.fromEntries(Object.entries(list).map(([name,[data]]) => [name,Boolean(validarMapa(data))])),
      Object.fromEntries(Object.entries(noches).map(([name,[data]]) => {
        const mapa = validarMapa(data);
        return [name,!mapa ? 'rechazado' : mapa.noche?.base === '/medios/mapa-0a1b2c3d/' && mapa.noche.niveles.length === 5 ? 'noche' : 'sin noche'];
      }))];
  },[cases,nocheCases]);
  const wrong = Object.entries(cases).filter(([name,[,expected]]) => results[0][name] !== expected).map(([name]) => name);
  check(!wrong.length,`mapa en carga: mapa.json se valida con teselas de 256 a 1024, ≤ 700 por nivel, un fondo de ≤ 16, columnas y filas coherentes y uno de los dos créditos con su fuente${wrong.length ? ' → falla: ' + wrong.join(', ') : ''}`);
  const origenes = await page.evaluate(async ([juego,poster]) => {
    const {validarMapa,avisoDe} = await import('/mapa-oficial.js');
    return [validarMapa(juego),validarMapa(poster)].map((mapa) => [mapa.credito,avisoDe(mapa),mapa.fuente,mapa.enlace,mapa.tipo].join(' | '));
  },[cases['índice real'][0],cases['póster con «Mapa: Rockstar Games»'][0]]);
  check(origenes[0] === 'Mapa: Rockstar Games · vía GTAVIMap | Mapa: Rockstar Games · vía GTAVIMap · Cuenta fan · No oficial | https://jeanropke.github.io/GTAVIMap/ | Mapa del juego en GTAVIMap | juego'
    && origenes[1] === 'Mapa: Rockstar Games | Mapa: Rockstar Games · Cuenta fan · No oficial | https://www.rockstargames.com/VI/media/artwork-wallpapers | Mapa oficial en Rockstar Games | poster',
    `mapa en carga: el crédito, el aviso y el enlace del pie salen de mapa.json (${origenes.join(' / ')})`);
  const wrongNight = Object.entries(nocheCases).filter(([name,[,expected]]) => results[1][name] !== expected).map(([name]) => `${name} (${results[1][name]})`);
  check(!wrongNight.length,`mapa en carga: la variante nocturna de mapa.json es opcional y, si no es válida, se ignora sin rechazar el mapa${wrongNight.length ? ' → falla: ' + wrongNight.join(', ') : ''}`);
  done();
  await context.close();

  // Un mapa.json enorme (un nivel de 16384 px en teselas de 128) vuelve al SVG
  // sin pedir ni una tesela.
  const huge = await browser.newContext({viewport:{width:1440,height:900}});
  await huge.route('**/medios/mapa.json',(route) => route.fulfill({json:mapIndex(128,[[16384,22814]])}));
  const hugePage = await huge.newPage();
  const hugeDone = watch(hugePage,'mapa.json enorme');
  const tileRequests = [];
  hugePage.on('request',(request) => { if (/\/medios\/mapa-[0-9a-f]{8}\//.test(request.url())) tileRequests.push(request.url()); });
  await hugePage.goto(base + '/#explorar');
  await hugePage.waitForSelector('#viewport:not(.map-pending)');
  await hugePage.waitForFunction(() => document.querySelector('#world.terrain-ready canvas.map-terrain'),null,{timeout:10000}).catch(() => {});
  await hugePage.waitForTimeout(300);
  const state = await ownMapState(hugePage);
  check(!state.official && !state.tiles && state.svg && state.terrain === 1 && !tileRequests.length && state.meta === ownMapNotice && state.credit,
    `mapa.json enorme: se rechaza, vuelve la cartografía SVG propia con su pie y no se pide ninguna tesela (${tileRequests.length})`);
  hugeDone();
  await huge.close();
}

// Mapa oficial (póster de Rockstar en teselas): capa, crédito, nivel de detalle
// según el zoom, marcadores en su sitio y vuelta al SVG si falta mapa.json, si
// no es válido o si no cargan las teselas del fondo.
const viceCity = async (page) => {
  await buscarEn(page,'Vice City');
  await page.locator('#results [data-id="vice-city"]').click();
  await page.waitForSelector('#detail:not([hidden])');
  await page.waitForTimeout(700);
  return page.evaluate(async () => {
    const entry = (await import('/data.js')).entries.find((item) => item.id === 'vice-city');
    // v4: la ficha abierta es un marcador suelto (aria-current) colocado con `translate`.
    const pin = document.querySelector('.map-point[aria-current="true"]');
    const [left,top] = pin.style.translate.split(' ').map(parseFloat);
    const markers = document.querySelector('#markers').getBoundingClientRect();
    const layer = (document.querySelector('.map-tiles') ?? document.querySelector('#world')).getBoundingClientRect();
    return {left,top,x:markers.left + left,y:markers.top + top,
      expectedX:layer.left + (entry.x - 29) / 818 * layer.width,expectedY:layer.top + (entry.y - 30) / 1139 * layer.height};
  });
};
// Pulsa «Acercar» hasta el 2000 %. En la v4 el zoom se anima: el botón se
// desactiva al llegar al máximo y, si un marcador o su vista previa pasa por
// encima durante la animación, el clic de Playwright desplaza #viewport
// (overflow: hidden) para alcanzarlo y descoloca el mapa. Se pulsa desde la
// página, sin mover el ratón.
const alMaximo = async (page, pausa) => {
  for (let i = 0; i < 12 && await page.locator('#zoom-in').isEnabled(); i++) {
    await page.locator('#zoom-in').evaluate((button) => button.click());
    await page.waitForTimeout(pausa);
  }
};
// Teselas en el DOM: las del fondo (z = fondoZ), las de detalle y, de ellas, las
// del nivel más detallado (z4: el z = 4 del póster o el z = 5 del mapa del juego).
const tileState = (page) => page.evaluate(([fondo,max]) => {
  const view = document.querySelector('#viewport').getBoundingClientRect();
  const tiles = [...document.querySelectorAll('.map-tiles img')].map((img) => ({z:Number(img.dataset.z),box:img.getBoundingClientRect(),loaded:img.complete && img.naturalWidth > 0}));
  const detail = tiles.filter((tile) => tile.z !== fondo);
  const z4 = tiles.filter((tile) => tile.z === max);
  // Cada tesela del nivel más detallado toca la vista ampliada en una tesela por cada lado.
  const near = z4.every(({box}) => box.right > view.left - box.width && box.left < view.right + box.width && box.bottom > view.top - box.height && box.top < view.bottom + box.height);
  const visible = z4.filter(({box}) => box.right > view.left && box.left < view.right && box.bottom > view.top && box.top < view.bottom);
  return {fondo:tiles.filter((tile) => tile.z === fondo).length,detail:detail.length,z4:z4.length,near,visible:visible.length,visibleLoaded:visible.every((tile) => tile.loaded)};
},[fondoZ,nivelMax]);

async function officialMap(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'mapa oficial');
  const tileRequests = [];
  page.on('request',(request) => { if (/\/medios\/mapa-[0-9a-f]{8}\//.test(request.url())) tileRequests.push(new URL(request.url()).pathname); });
  await page.goto(base + '/');
  await page.waitForTimeout(1500);
  check(!tileRequests.length,`mapa oficial: el inicio no descarga teselas del mapa (${tileRequests.length})`);
  await page.goto(base + '/#explorar');
  await page.reload();
  await page.waitForSelector('#viewport.official-map');
  await page.waitForFunction((z) => [...document.querySelectorAll(`.map-tiles img[data-z="${z}"]`)].every((img) => img.complete && img.naturalWidth > 0),fondoZ);
  await page.waitForTimeout(400);
  const layer = await page.evaluate(() => {
    const tiles = document.querySelector('.map-tiles');
    const first = tiles.firstElementChild;
    return {
      parent:tiles.parentElement.id,first:tiles === tiles.parentElement.firstElementChild,
      fondo:first.dataset.z,count:first.querySelectorAll('img').length,
      attrs:[...tiles.querySelectorAll('img')].every((img) => img.alt === '' && img.draggable === false && img.decoding === 'async' && /^\/medios\/mapa-[0-9a-f]{8}\/\d\/\d+-\d+\.webp$/.test(img.getAttribute('src'))),
      svg:[...document.querySelectorAll('#world > svg')].every((node) => getComputedStyle(node).display === 'none'),
      terrain:document.querySelectorAll('#world canvas.map-terrain').length,
      labels:getComputedStyle(document.querySelector('#map-labels')).display,
      shown:[...document.querySelectorAll('#map-labels .map-label:not(.is-faded)')].map((node) => node.classList[1]),
      sea:getComputedStyle(document.querySelector('#viewport')).backgroundColor
    };
  });
  check(layer.parent === 'world' && layer.first && layer.fondo === String(fondoZ) && layer.count === fondoTeselas && layer.attrs,
    `mapa oficial: la capa de teselas va dentro de #world, bajo marcadores y rutas, con el fondo z = ${fondoZ} (${layer.count} teselas, alt vacío, sin arrastre)`);
  check(layer.svg && !layer.terrain,'mapa oficial: no se ven el SVG propio ni el relieve');
  check(layer.labels !== 'none' && layer.shown.length >= 3 && layer.shown.every((nivel) => nivel === 'condado' || nivel === 'agua'),
    `mapa oficial: sobre las teselas se ven los rótulos propios, al zoom inicial solo condados y agua (${layer.shown.join(', ')})`);
  check(layer.sea === marNoche,`mapa oficial: fuera del mapa, en la vista nocturna, se ve el mar ${mapaJuego ? 'nocturno del mapa del juego' : 'del borde del póster'} (${layer.sea})`);
  const credit = page.locator('#map-credit');
  const creditBox = await credit.boundingBox();
  const viewBox = await page.locator('#viewport').boundingBox();
  check(await credit.isVisible() && (await credit.textContent()).trim() === mapCredit
    && Math.abs(creditBox.x + creditBox.width - (viewBox.x + viewBox.width)) < 1 && Math.abs(creditBox.y + creditBox.height - (viewBox.y + viewBox.height)) < 1,
    `mapa oficial: «${mapCredit}» se ve en la esquina inferior derecha del mapa`);
  check(await contrast(credit) >= 4.5,'mapa oficial: el crédito del mapa tiene contraste suficiente');
  check((await page.locator('.map-meta').textContent()).includes(mapNotice) && !(await page.locator('.map-meta').textContent()).includes('esquemático')
    && (await page.locator('.panel-notice').textContent()).includes(mapCredit + '.'),`mapa oficial: el pie del mapa dice «${mapNotice}»`);
  const link = await page.locator('#map-source-link').evaluate((node) => [node.href,node.textContent.trim(),node.target,node.rel]);
  check(link[0] === mapLink[0] && link[1] === mapLink[1] && link[2] === '_blank' && link[3].includes('noopener'),`mapa oficial: el enlace del pie lleva a «${link[1]}» (${link[0]})`);
  const filtros = () => page.evaluate(() => {
    const tiles = document.querySelector('.map-tiles');
    return {noche:tiles.classList.contains('noche'),filtro:getComputedStyle(tiles).filter,mar:getComputedStyle(document.querySelector('#viewport')).backgroundColor};
  });
  const night = await filtros();
  await page.locator('#layer').click();
  await page.waitForTimeout(300);
  const day = await filtros();
  await page.locator('#layer').click();
  await page.waitForTimeout(300);
  if (mapaIndice.noche) {
    check(night.noche && night.filtro === 'none' && !day.noche && day.filtro === 'none' && day.mar === marDia,
      `mapa oficial: la vista nocturna usa la variante «noche» de mapa.json sin atenuar y la clara las teselas de día (${night.filtro} / ${day.filtro}, mar ${day.mar})`);
  } else check(night.filtro.includes('brightness') && day.filtro === 'none',`mapa oficial: la vista nocturna atenúa el mapa (${night.filtro}) y la clara lo deja tal cual`);
  const start = await tileState(page);
  check(start.fondo === fondoTeselas && start.detail === 0,`mapa oficial: al 100 % solo está el fondo (${start.fondo} + ${start.detail} de detalle)`);

  const vice = await viceCity(page);
  check(Math.abs(vice.x - vice.expectedX) < 1 && Math.abs(vice.y - vice.expectedY) < 1,
    `mapa oficial: el marcador de Vice City cae en su sitio del mapa (${vice.x.toFixed(1)}, ${vice.y.toFixed(1)} frente a ${vice.expectedX.toFixed(1)}, ${vice.expectedY.toFixed(1)})`);
  await page.keyboard.press('Escape');
  await alMaximo(page,120);
  const loaded = await page.waitForFunction((z) => {
    const view = document.querySelector('#viewport').getBoundingClientRect();
    const tiles = [...document.querySelectorAll(`.map-tiles img[data-z="${z}"]`)];
    return tiles.length && tiles.filter((img) => { const box = img.getBoundingClientRect(); return box.right > view.left && box.left < view.right && box.bottom > view.top && box.top < view.bottom; })
      .every((img) => img.complete && img.naturalWidth > 0);
  },nivelMax,{timeout:10000}).then(() => true,() => false);
  await page.waitForTimeout(500);
  const deep = await tileState(page);
  check((await page.locator('#scale').textContent()).startsWith('2000 %') && loaded && deep.visible > 0 && deep.visibleLoaded,
    `mapa oficial: al 2000 % carga las teselas de z = ${nivelMax} de la zona visible (${deep.visible} visibles)`);
  check(deep.z4 <= 40 && deep.detail <= 40 && deep.near && deep.fondo === fondoTeselas,
    `mapa oficial: en el DOM solo hay teselas de detalle de la vista y su margen (${deep.detail} de ${totalTeselas - fondoTeselas}; máximo 40)`);
  await page.screenshot({path:shot('mapa-oficial-2000.png')});
  await page.locator('#reset-map').click();
  await page.waitForTimeout(800);
  const back = await tileState(page);
  check(back.detail === 0 && back.fondo === fondoTeselas,`mapa oficial: al volver al 100 % se quitan las teselas de detalle (${back.detail})`);
  const total = new Set(tileRequests).size;
  // v4: el zoom animado (pasos de ×1,6) pasa por z = 3 al acercar y al volver al 100 %.
  // El mapa del juego tiene un nivel más (z = 5, 494 teselas) y, al probar la
  // vista clara, se piden también las 12 del fondo de día: hasta 160 de 676.
  const tope = nivelMax > 4 ? 160 : 100;
  check(total < tope,`mapa oficial: el recorrido descarga ${total} teselas de ${totalTeselas} (menos de ${tope})`);
  await page.screenshot({path:shot('mapa-oficial.png')});
  done();
  await context.close();

  // Las teselas que se quitan antes de terminar de cargar pierden el src (el
  // navegador corta la descarga). Las de detalle se retrasan para que el zoom
  // de ida y vuelta las quite a medias.
  const slow = await browser.newContext({viewport:{width:1440,height:900}});
  await slow.route(new RegExp(`/medios/mapa-[0-9a-f]{8}/(?!${fondoZ}/)\\d/`),async (route) => {
    await new Promise((resolve) => setTimeout(resolve,2500));
    await route.continue().catch(() => {});
  });
  const slowPage = await slow.newPage();
  const slowDone = watch(slowPage,'mapa oficial con teselas lentas');
  await slowPage.goto(base + '/#explorar');
  await slowPage.waitForSelector('#viewport.official-map');
  await slowPage.evaluate(() => {
    window.__teselasQuitadas = [];
    new MutationObserver((records) => {
      for (const record of records) for (const node of record.removedNodes) {
        // Una capa que solo se reordena (append de un nodo que ya estaba) sigue en el DOM.
        if (node.nodeType !== 1 || node.isConnected) continue;
        for (const img of node.matches('img') ? [node] : node.querySelectorAll('img')) {
          window.__teselasQuitadas.push({z:img.dataset.z,src:img.hasAttribute('src'),complete:img.complete});
        }
      }
    }).observe(document.querySelector('.map-tiles'),{childList:true,subtree:true});
  });
  await alMaximo(slowPage,80);
  await slowPage.waitForTimeout(300);
  await slowPage.locator('#reset-map').click();
  await slowPage.waitForTimeout(600);
  const removed = await slowPage.evaluate(() => window.__teselasQuitadas);
  const cut = removed.filter((tile) => !tile.src).length;
  const halfway = removed.filter((tile) => tile.src && !tile.complete).length;
  check(cut > 0 && !halfway && removed.every((tile) => tile.z !== String(fondoZ)),
    `mapa oficial: al quitar teselas que aún cargan se les quita el src para cortar la descarga (${cut} cortadas, ${halfway} a medias con src)`);
  slowDone();
  await slow.close();

  // Móvil a 360 px con una ficha abierta: el crédito del mapa se ve entero y
  // no pisa ningún botón.
  const phone = await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const phonePage = await phone.newPage();
  const phoneDone = watch(phonePage,'mapa oficial 360 px');
  await phonePage.goto(base + '/#explorar');
  await phonePage.waitForSelector('#viewport.official-map');
  // v4: la hoja inferior se coloca cuando ya hay marcadores; antes, el clic
  // de Playwright desplazaría la rejilla para alcanzarla.
  await phonePage.waitForSelector('.map-point:not([hidden])');
  await phonePage.waitForTimeout(500);
  await phonePage.locator('#mobile-filters').click();
  await phonePage.waitForTimeout(400);
  await buscarEn(phonePage,'Vice City');
  await phonePage.locator('#results [data-id="vice-city"]').click();
  await phonePage.waitForSelector('#detail:not([hidden])');
  await phonePage.waitForTimeout(700);
  const mobileCredit = await phonePage.evaluate(() => {
    const node = document.querySelector('#map-credit');
    const box = node.getBoundingClientRect();
    const overlap = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const points = [[box.left + 3,box.top + 2],[box.left + box.width / 2,box.top + box.height / 2],[box.right - 3,box.top + 2],[box.right - 3,box.bottom - 2]];
    // El crédito no recibe toques (pointer-events: none): se activan un momento
    // para que elementFromPoint diga si hay algo encima.
    node.style.pointerEvents = 'auto';
    const onTop = points.every(([x,y]) => document.elementFromPoint(x,y) === node);
    node.style.pointerEvents = '';
    return {
      visible:!node.hidden && box.width > 0,onTop,
      detail:overlap(box,document.querySelector('#detail').getBoundingClientRect()),
      // Lo que la ficha recorta al desplazarse (overflow: auto) no se ve: cuenta solo la parte visible.
      buttons:[...document.querySelectorAll('button,a')].filter((item) => {
        if (!item.offsetParent) return false;
        const own = item.getBoundingClientRect();
        const clip = item.closest('#detail')?.getBoundingClientRect();
        const seen = clip ? {left:Math.max(own.left,clip.left),right:Math.min(own.right,clip.right),top:Math.max(own.top,clip.top),bottom:Math.min(own.bottom,clip.bottom)} : own;
        return seen.top < seen.bottom && overlap(box,seen);
      }).map((item) => item.id || item.textContent.trim())
    };
  });
  check(mobileCredit.visible && mobileCredit.onTop && !mobileCredit.detail && !mobileCredit.buttons.length,
    `mapa oficial 360 px: con una ficha abierta, «${mapCredit}» se ve entero y no pisa botones${mobileCredit.detail || !mobileCredit.onTop ? ' → tapado' : ''}${mobileCredit.buttons.length ? ' → ' + mobileCredit.buttons.join(', ') : ''}`);
  await phonePage.screenshot({path:shot('movil-360-ficha-mapa-oficial.png')});
  phoneDone();
  await phone.close();

  // Sin mapa.json (404), con datos no válidos o sin las teselas del fondo:
  // vuelven el SVG, el relieve y el pie de siempre.
  const reference = vice;
  const cases = [
    ['sin mapa.json',(context) => context.route('**/medios/mapa.json',(route) => route.fulfill({status:404,contentType:'text/plain',body:'No encontrado'}))],
    ['mapa.json no válido',(context) => context.route('**/medios/mapa.json',async (route) => {
      const data = await (await route.fetch()).json();
      data.base = 'https://example.com/mapa-63e1ce59/';
      await route.fulfill({json:data});
    })],
    ['mundo distinto',(context) => context.route('**/medios/mapa.json',async (route) => {
      const data = await (await route.fetch()).json();
      data.mundo.width = 900;
      await route.fulfill({json:data});
    })],
    ['sin teselas',(context) => context.route(/\/medios\/mapa-[0-9a-f]{8}\/2\//,(route) => route.fulfill({status:404,contentType:'text/plain',body:'No encontrado'}))]
  ];
  for (const [name,setup] of cases) {
    const context = await browser.newContext({viewport:{width:1440,height:900}});
    await setup(context);
    const page = await context.newPage();
    const label = `mapa oficial ${name}`;
    const done = watch(page,label);
    const foreign = [];
    page.on('request',(request) => { if (!request.url().startsWith(base) && !request.url().startsWith('data:')) foreign.push(request.url()); });
    await page.goto(base + '/#explorar');
    await page.waitForSelector('.map-point');
    await page.waitForFunction(() => document.querySelector('#world.terrain-ready canvas.map-terrain'),null,{timeout:10000}).catch(() => {});
    const state = await page.evaluate(() => ({
      official:document.querySelector('#viewport').classList.contains('official-map'),tiles:document.querySelectorAll('.map-tiles').length,
      svg:getComputedStyle(document.querySelector('#world > svg')).display !== 'none',terrain:document.querySelectorAll('#world canvas.map-terrain').length,
      credit:document.querySelector('#map-credit').hidden,meta:document.querySelector('.map-meta').textContent,notice:document.querySelector('.panel-notice').textContent
    }));
    check(!state.official && !state.tiles && state.svg && state.terrain === 1 && !foreign.length,`${label}: vuelven la cartografía SVG propia y el relieve${foreign.length ? ' → pide ' + foreign[0] : ''}`);
    check(state.credit && state.meta.includes(ownMapNotice) && state.notice.includes('Mapa esquemático de diseño propio.'),`${label}: el pie vuelve a «${ownMapNotice}», sin crédito de Rockstar`);
    if (name === 'sin mapa.json') {
      const own = await viceCity(page);
      check(Math.abs(own.left - reference.left) < .5 && Math.abs(own.top - reference.top) < .5 && Math.abs(own.x - own.expectedX) < 1,
        `${label}: el marcador de Vice City está en el mismo sitio que con el mapa oficial`);
      await page.screenshot({path:shot('mapa-sin-oficial.png')});
    }
    done();
    await context.close();
  }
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

  // Un hallazgo marcado con spoilers: oculto con «Sin spoilers» y, sin ese modo,
  // con la etiqueta «Contiene spoilers».
  await page.goto(moderatorBase + '/#hallazgos');
  await page.locator('#new-find').click();
  await page.waitForSelector('#find-form:not([hidden])');
  await form.locator('[name="title"]').fill('Hallazgo ficticio con spoilers');
  await form.locator('[name="region"]').selectOption('Grassrivers');
  await form.locator('[name="description"]').fill('Descripción ficticia de un hallazgo marcado con spoilers.');
  await form.locator('[name="x"]').evaluate((node) => { node.value = '430'; });
  await form.locator('[name="y"]').evaluate((node) => { node.value = '810'; });
  await form.locator('[name="spoiler"]').check();
  await form.locator('[name="consent"]').check();
  await form.locator('[name="terms"]').check();
  await form.locator('[type="submit"]').click();
  await page.waitForFunction(() => document.querySelector('#find-status').textContent.includes('Aportación recibida'));
  await page.goto(moderatorBase + '/revision.html');
  await page.locator('[data-review="published"]').first().click();
  await page.waitForTimeout(500);
  await page.goto(moderatorBase + '/#explorar');
  await page.reload();
  await page.waitForSelector('.map-point');
  const buscar = async () => {
    await buscarEn(page,'Hallazgo ficticio con spoilers');
    await page.waitForTimeout(300);
    return page.locator('#results .result').evaluateAll((nodes) => nodes.map((node) => node.dataset.id));
  };
  const oculto = (await buscar()).length === 0;
  await page.locator('#spoiler').click();
  await page.waitForFunction(() => [...document.querySelectorAll('#results .result')].some((node) => node.dataset.id.startsWith('community-')));
  const visible = await buscar();
  const zona = await page.locator('#results .result .result-area').first().textContent();
  await page.locator('#results .result').first().click();
  const etiqueta = await page.locator('#detail .content-badge').allTextContents();
  check(oculto && visible.length === 1 && zona.includes('Contiene spoilers') && JSON.stringify(etiqueta) === '["Contiene spoilers"]',
    'comunidad: un hallazgo con spoilers se oculta con «Sin spoilers» y, sin ese modo, lleva «Contiene spoilers»');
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
  check(entries.length === 613 && fichas.length === 85 && fichas.every(Boolean) && byId.has('farm-fix') && new Set(entries.map((entry) => entry.id)).size === entries.length,
    `ampliación: 85 fichas nuevas sin ids repetidos y ninguna antigua borrada (${entries.length} en total con la ronda 3, sin sus 6 repetidas)`);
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
  // Dos fichas con la posición de GTAVIMap pueden caer juntas si GTAVIMap las
  // pone juntas (la Shamal y la Youga de Love Fist, en el mismo hangar): el
  // mapa las agrupa y su grupo abre la lista. Lo puesto a mano, no.
  const juntas = fichas.filter((entry) => entries.some((other) => other !== entry && Math.hypot(other.x - entry.x,other.y - entry.y) < 2 && !(entry.posicionGtavimap && other.posicionGtavimap))).map((entry) => entry.id);
  check(!juntas.length,`ampliación: ninguna ficha nueva cae encima de otra (≥ 2 unidades), salvo las que GTAVIMap pone juntas${juntas.length ? ' → ' + juntas.join(', ') : ''}`);
  const fix = (id) => byId.get(id);
  const cajasOperacion = {2:['nova','farm-fix','thirsty-wolf-safe','sunrise-rv','palmer-safe','watson-safehouse','janjak-safe','drip-drops-safe','chatfield-safe','carrier-warehouse-safe'],3:['casa-guardia','saber-cuba-safe','saber-balsero-safe']};
  const cajasMal = Object.entries(cajasOperacion).flatMap(([capitulo,ids]) => ids.filter((id) => fix(id).capitulo !== Number(capitulo) || !fix(id).adulto));
  check(!cajasMal.length,`cajas: las 13 de operaciones ilegales van +18 y en el capítulo 2 (3 las de Guardia Brothers)${cajasMal.length ? ' → ' + cajasMal.join(', ') : ''}`);
  check(fix('thirsty-wolf-safe').code === '1982' && fix('thirsty-wolf-safe').trust !== 'disputed' && fix('applesauce-bobcat').code === '360782','correcciones: Thirsty Wolf lleva 1982 y el Applesauce Bobcat, 360782');
  check(fix('belpoint-wreck-safe').code === '731997' && ![fix('belpoint-wreck-safe').source,...fix('belpoint-wreck-safe').evidence].includes('dexertoSafes'),'correcciones: el yate de Belpoint lleva 731997 (4242 es la caja del Big Day Motel) y no cita la lista que lo confunde');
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
  // El perro de la moto de agua está mar adentro a propósito. Las que llevan la
  // posición de GTAVIMap no se miden con la silueta propia, que es aproximada:
  // su posición es la del punto de GTAVIMap (capasGtavimap lo comprueba).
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
  },fichas.filter((entry) => !entry.posicionGtavimap).map((entry) => [entry.id,entry.x,entry.y]));
  check(!agua.length,`ampliación: las fichas nuevas puestas a mano caen en tierra o junto a la costa de la silueta${agua.length ? ' → ' + agua.map(([id,r]) => id + ' a ' + r).join(', ') : ''}`);

  const panel = await page.locator('#categories fieldset').filter({hasText:'Botín y secretos'}).locator('input[data-type="secret"]').count();
  await page.locator('#hide-all').click();
  await page.locator('#categories input[data-type="secret"]').check();
  const secretos = Number(await page.locator('#result-total').textContent());
  const ajenas = await page.evaluate((color) => [...document.querySelectorAll('#results .result')].filter((node) => !node.getAttribute('style').includes(color)).length,groups.secret.color);
  const numero = await page.locator('#categories label:has(input[data-type="secret"]) .category-number').textContent();
  check(panel === 1 && secretos === total('secret') && secretos > 0 && !ajenas && Number(numero) === secretos,`ampliación: el filtro «Secretos y encargos» del grupo «Botín y secretos» deja solo sus ${secretos} fichas`);
  await page.locator('#show-all').click();
  for (const [query,id,count] of [['Shirley','shirley-errands',2],['Love Fist','love-fist-shamal',2],['Top Fun','drones-tisha-wocka',11]]) {
    await buscarEn(page,query);
    await page.waitForTimeout(150);
    const ids = await page.locator('#results .result').evaluateAll((nodes) => nodes.map((node) => node.dataset.id));
    check(ids.includes(id) && ids.length === count,`ampliación: buscar «${query}» encuentra ${ids.length} fichas (${ids.slice(0,3).join(', ')}…)`);
  }
  await buscarEn(page,'Shirley');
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
  await buscarEn(page,'Top Fun Drones Tisha');
  await page.locator('#results [data-id="drones-tisha-wocka"]').click();
  const drones = await ficha.locator('.entry-sources a.source').evaluateAll((nodes) => nodes.map((node) => node.href));
  check(drones.length === 2 && drones.every((href) => href.startsWith('https://')) && (await ficha.textContent()).includes('Pendiente de confirmar en partida'),'ampliación: una furgoneta de drones enlaza sus 2 fuentes https y avisa de que falta confirmarla');
  // Las cajas de operaciones ilegales van como su botín: ocultas por defecto.
  await buscarEn(page,'Thirsty Wolf');
  check(!(await page.locator('#results [data-id="thirsty-wolf-safe"]').count()) && await page.locator('#results [data-id="thirsty-wolf-pool"]').count() === 1,'cajas: la de Thirsty Wolf no sale por defecto en el buscador del mapa y el billar del mismo bar, sí');
  await buscarEn(page,'Pelican Valley');
  await page.locator('#results [data-id="pelican-safe"]').click();
  const reveal = ficha.locator('[data-action="code"]',{hasText:'Mostrar código'});
  if (await reveal.count()) await reveal.click();
  check((await ficha.locator('.code').textContent()) === '0072','cajas: la de Pelican Valley, que no es de una operación, sale por defecto y enseña su combinación');
  await buscarEn(page,'Final Flush');
  await page.locator('#results [data-id="final-flush"]').click();
  if (await reveal.count()) await reveal.click();
  check((await ficha.locator('.code-wrap').textContent()).includes('Respuesta') && (await ficha.locator('.code').textContent()) === '00-00-02','ampliación: The Final Flush muestra «Respuesta 00-00-02» en lugar de «Combinación»');
  await buscarEn(page,'');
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

// Búsqueda con los nombres del mapa del juego (alias de src/nombres.js): los
// rótulos dicen «CAYO LENTO», «AIVC» o «BASE AÉREA MILE ZERO» y las fichas, como
// sus fuentes, «Key Lento» o «Mile Zero Air Station». Las dos formas dan lo
// mismo en el buscador del mapa y en el del inicio. El aeropuerto ya se llama
// AIVC en los textos, salvo «VCIA Takedown», que es el nombre de una misión.
// También, la pistola 1922 de Martha y la cabaña de Moreau (petición 10, 25/12).
async function nombresDelMapa(browser) {
  const {armas,vehiculos,fichasCatalogo} = await import('../src/catalogo.js');
  const ronda = await import('../src/atlas-ronda3.js');
  const {ronda3} = ronda;
  const gtavimap = JSON.parse(readFileSync(new URL('../src/datos/gtavimap-fase1.json',import.meta.url),'utf8'));
  const puntos = gtavimap.capas.flatMap((capa) => capa.puntos);
  // En los textos en español del catálogo el aeropuerto es «(AIVC)»; los
  // nombres propios en inglés del juego («VCIA Takedown» y los saltos «VCIA
  // Concourse»… de GTAVIMap) se quedan como están.
  const textos = [...armas,...vehiculos].map((item) => item.detalle).concat(fichasCatalogo.map((fila) => fila[6]));
  const aeropuerto = textos.map((texto) => /aeropuerto \((AIVC|VCIA)\)/.exec(texto)?.[1]).filter(Boolean);
  const vcia = textos.filter((texto) => /\bVCIA\b/.test(texto));
  const puntosVcia = puntos.filter((punto) => /\bVCIA\b/.test(punto[3])).length;
  check(aeropuerto.length > 0 && aeropuerto.every((forma) => forma === 'AIVC') && vcia.length === 1 && vcia[0].includes('«VCIA Takedown»')
    && puntosVcia > 0 && !puntos.some((punto) => /\bAIVC\b/.test(punto[3])),
    `nombres del mapa: el catálogo dice «aeropuerto (AIVC)» en ${aeropuerto.length} textos y ninguno «(VCIA)»; «VCIA Takedown» y los ${puntosVcia} puntos «VCIA …» de GTAVIMap siguen con su nombre del juego`);
  const fichaMartha = fichasCatalogo.find(([id]) => id === 'arma-marthas-1922');
  const tarjetaMartha = armas.find((arma) => arma.ficha === 'arma-marthas-1922');
  const cabana = ronda3.find(([id]) => id === 'scan-outlaws-cabin');
  const enlazados = puntos.filter((punto) => ['arma-marthas-1922','scan-outlaws-cabin'].includes(punto[7]));
  check(fichaMartha[8].capitulo === 3 && tarjetaMartha?.capitulo === 3 && cabana[8].capitulo === 3
    && enlazados.length === 2 && enlazados.every((punto) => punto[4] === 3),
    `nombres del mapa: la Martha’s 1922 y el escaneo de Outlaw’s Cabin van en el capítulo 3, también sus ${enlazados.length} puntos de GTAVIMap`);
  // El mismo texto verificado (25/12) en la ficha y la tarjeta del catálogo y en
  // la fila de Gemini, y el mismo nombre en español de la cabaña en el escaneo.
  const filaGemini = /\['martha-1922', '[^']*', '[^']*', \w+, '([^']*)'/.exec(readFileSync(new URL('../src/atlas-gemini.js',import.meta.url),'utf8'))?.[1];
  check(Boolean(filaGemini) && filaGemini === fichaMartha[6] && fichaMartha[6] === tarjetaMartha.detalle
    && fichaMartha[6].includes('Cabaña de los forajidos (Outlaw’s Cabin)') && cabana[6].startsWith('Cabaña de los forajidos'),
    'nombres del mapa: la Martha’s 1922 dice lo mismo en catalogo.js (ficha y tarjeta) y en atlas-gemini.js, y la cabaña se llama «Cabaña de los forajidos» también en su escaneo');

  // Para comprobar los resultados sin repetir la lógica del buscador: el texto
  // de cada ficha y de cada punto de GTAVIMap, como lo busca app.js.
  const datos = await import('../src/data.js');
  const fijas = [...datos.entries,...datos.sumarRonda3(ronda)];
  const vistas = new Set(fijas.map((entry) => entry.id));
  const conCatalogo = [...fijas,...fichasCatalogo.filter(([id]) => !vistas.has(id)).map(datos.ficha)];
  const porId = new Map([...conCatalogo,...datos.sumarGemini(await import('../src/atlas-gemini.js'),conCatalogo)].map((entry) => [entry.id,entry]));
  const plano = (texto) => String(texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  const textoFicha = (entry) => plano(`${entry.title} ${entry.region} ${datos.groups[entry.type].label} ${entry.subtype ?? ''} ${entry.body} ${entry.code ?? ''}`);
  const nombreGrupo = new Map(gtavimap.grupos.map(([id,nombre]) => [id,nombre]));
  const textosPuntos = gtavimap.capas.flatMap((capa) => capa.puntos.map((punto) => plano(`${punto[3]} ${capa.nombre} ${nombreGrupo.get(capa.grupo)} ${punto[6] ?? ''}`)));

  const context = await browser.newContext({viewport:{width:1280,height:800}});
  const page = await context.newPage();
  const done = watch(page,'nombres del mapa');
  await page.goto(base + '/#explorar');
  await page.waitForSelector('html[data-catalogo="listo"] .map-point');
  await page.waitForSelector('html[data-capas="listo"]');
  const buscar = async (texto) => {
    await buscarEn(page,texto);
    await page.waitForTimeout(150);
    return [Number(await page.locator('#result-total').textContent()),await page.locator('#results .result').evaluateAll((nodes) => nodes.map((node) => node.dataset.id)),
      numero(await page.locator('#capas-total').textContent())];
  };
  for (const [delMapa,deFichas,id] of [['Cayo Lento','Key Lento','key-lento'],['AIVC','VCIA','vcia'],['Base aérea Mile Zero','Mile Zero Air Station','mile-zero']]) {
    const [total,ids,puntosMapa] = await buscar(delMapa);
    const [totalFichas,,puntosFichas] = await buscar(deFichas);
    check(total > 0 && total === totalFichas && ids[0] === id && puntosMapa === puntosFichas,
      `nombres del mapa: en el mapa, «${delMapa}» da ${total} fichas y ${puntosMapa} puntos, lo mismo que «${deFichas}» (${totalFichas} y ${puntosFichas}), con «${id}» la primera`);
  }
  // Fichas que nombran el sitio con otras palabras («Gellhorn International
  // Raceway», «del sur del condado de Vice-Dale», «hangar del aeropuerto
  // (AIVC)»): la frase seguida no las pierde, si se ven con los filtros de inicio.
  for (const [consulta,ids] of [['Gellhorn Raceway',['raceway-jump']],['Condado de Vice-Dale Sur',['antenna-nest']],['AIVC',['love-fist-shamal','love-fist-youga']]]) {
    const visibles = ids.filter((id) => porId.get(id)?.capitulo === 1 && !porId.get(id).adulto);
    const [total,encontradas] = await buscar(consulta);
    check(visibles.every((id) => encontradas.includes(id)),
      `nombres del mapa: «${consulta}» (${total} fichas) encuentra ${ids.join(' y ')} (${visibles.length} de ${ids.length} visibles con «Sin spoilers»)`);
  }
  // Sin falsos positivos (revisor-web, 25/12): un nombre de la lista se busca
  // como frase seguida, no como palabras sueltas en cualquier parte («river»
  // dentro de Grassrivers, «puerto» dentro de «aeropuerto» o «portátil»).
  for (const [consulta,formas] of [['Bahía de Leónida',['bahia de leonida','leonida bay']],['Río Pelican',['rio pelican','pelican river']],['Puerto de Vice City',['puerto de vice city','port vice city']]]) {
    const [total,ids,puntosVistos] = await buscar(consulta);
    const ajenas = ids.filter((id) => !porId.has(id) || !formas.some((forma) => textoFicha(porId.get(id)).includes(forma)));
    const posibles = textosPuntos.filter((texto) => formas.some((forma) => texto.includes(forma))).length;
    check(ids.length === total && !ajenas.length && puntosVistos <= posibles,
      `nombres del mapa: «${consulta}» solo trae lo que nombra ese sitio (${total} fichas y ${puntosVistos} puntos, de ${posibles} posibles)${ajenas.length ? ' → otros sitios: ' + ajenas.join(', ') : ''}`);
  }
  await buscarEn(page,'');
  await page.goto(base + '/');
  await page.reload();
  await inicioListo(page);
  await page.locator('#buscar-todo').fill('Cayo Lento');
  await page.waitForSelector('#buscar-resultados [role="option"]');
  const sitios = await page.locator('#buscar-resultados [role="group"][aria-label="Sitios del mapa"] [role="option"] strong').allTextContents();
  const resaltados = await page.locator('#buscar-resultados [role="group"][aria-label="Sitios del mapa"] [role="option"] strong mark').allTextContents();
  check(sitios.includes('Key Lento') && resaltados.length > 0 && resaltados.every((texto) => texto === 'Key Lento'),
    `nombres del mapa: en el buscador del inicio, «Cayo Lento» encuentra Key Lento (${sitios.slice(0,3).join(', ')}…) y resalta «${resaltados[0]}»`);
  done();
  await context.close();
}

// Informe de Gemini (21/12) en el Atlas v4: 105 de sus 107 filas ya están en el
// catálogo (catalogo.js y atlas-ronda3.js) y no se repiten; las 2 que faltaban
// llegan con él como «Pendiente de verificación · 1 fuente», junto a su ancla.
const palabras = (text) => String(text ?? '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/\([^)]*\)/g,' ').replace(/[’'`]/g,'')
  .replace(/&/g,' and ').replace(/[^a-z0-9.]+/g,' ').replace(/\b(\w+)s\b/g,'$1').trim().split(' ').filter(Boolean);
// Mismo nombre: todas las palabras de uno están en el otro (sin plurales ni lo
// que va entre paréntesis, que en las fichas de Gemini es el sitio).
const mismoNombre = (a, b) => {
  const [x,y] = [palabras(a),palabras(b)];
  const comunes = y.filter((word) => x.includes(word)).length;
  return y.length > 0 && (comunes === y.length || comunes === x.length);
};

async function gemini(browser) {
  const datos = await import('../src/data.js');
  const {sources, regions} = datos;
  const fijas = await fichasFijas();
  const {fichasCatalogo,armas,vehiculos,armerias} = await import('../src/catalogo.js');
  const {ronda3: filasRonda3} = await import('../src/atlas-ronda3.js');
  const informe = await import('../src/atlas-gemini.js');
  const {anclasGemini,opcionesGemini,enCatalogo} = informe;
  const {worldBox} = await import('../src/mapa.js');
  const ids = new Set(fijas.map((entry) => entry.id));
  const antes = [...fijas,...fichasCatalogo.filter(([id]) => !ids.has(id)).map(datos.ficha)];
  const fichas = datos.sumarGemini(informe,antes);
  const entries = [...antes,...fichas];
  const byId = new Map(entries.map((entry) => [entry.id,entry]));
  const filas = Object.keys(anclasGemini);
  check(filas.length === 107 && Object.keys(enCatalogo).length === 105 && fichas.length === 2
    && filas.every((id) => (id in enCatalogo) !== fichas.some((entry) => entry.id === id)) && new Set(entries.map((entry) => entry.id)).size === entries.length,
    `gemini: de sus 107 filas, ${Object.keys(enCatalogo).length} ya están en el catálogo v4 y ${fichas.length} entran en el mapa (${fichas.map((entry) => entry.id).join(', ')}), sin ids repetidos`);
  check(!datos.entries.some((entry) => entry.source?.startsWith('gemini')),'gemini: sus fichas no entran en la primera carga; llegan con el catálogo');
  const elementos = [...armas,...vehiculos];
  const destinos = new Set([...elementos.map((item) => item.id),...fichasCatalogo.map(([id]) => id),...filasRonda3.map(([id]) => id)]);
  const sinDestino = Object.entries(enCatalogo).filter(([,id]) => !destinos.has(id)).map(([id]) => id);
  check(!sinDestino.length,`gemini: cada fila que ya está en el catálogo apunta a un arma, vehículo o ficha que existe${sinDestino.length ? ' → ' + sinDestino.join(', ') : ''}`);

  // Que nada salga repetido: ninguna ficha de Gemini que entra se llama como
  // una variante única, un vehículo destacado, una armería o una ficha del mapa.
  const nombres = [...armas.filter((item) => item.tipo === 'unica'),...vehiculos.filter((item) => item.tipo === 'destacado')].map((item) => item.nombre)
    .concat(armerias.map((item) => item.nombre),antes.map((entry) => entry.title));
  const repetidas = fichas.filter((entry) => nombres.some((nombre) => mismoNombre(entry.title,nombre))).map((entry) => entry.id);
  check(!repetidas.length,`gemini: ninguna ficha nueva repite un arma, vehículo, armería o ficha del catálogo${repetidas.length ? ' → ' + repetidas.join(', ') : ''}`);

  // Quitar una fila de Gemini no deja ver nada que ella ocultaba con «Sin spoilers».
  const elemento = (id) => elementos.find((item) => item.id === id || item.ficha === id);
  const ocultaba = Object.keys(enCatalogo).filter((id) => opcionesGemini[id].spoiler || (opcionesGemini[id].capitulo ?? 1) > 1);
  const destapadas = ocultaba.filter((id) => [byId.get(enCatalogo[id]),elemento(enCatalogo[id])].filter(Boolean)
    .some((cosa) => !cosa.spoiler && (cosa.capitulo ?? 1) <= 1));
  check(ocultaba.length === 4 && !destapadas.length && byId.get('arma-donnies-knife').spoiler && elemento('arma-donnies-knife').spoiler,
    `gemini: las ${ocultaba.length} filas que «Sin spoilers» ocultaba siguen ocultas en el catálogo (Donnie’s Knife lleva su marca de spoiler)${destapadas.length ? ' → ' + destapadas.join(', ') : ''}`);

  const mal = fichas.filter((entry) => entry.trust !== 'single' || entry.evidence.length || entry.capitulo !== 1 || entry.capituloNota !== 'estimado' || entry.adulto || entry.spoiler
    || entry.source !== (entry.type === 'vehicle' ? 'geminiVehiculos' : 'geminiArmas') || sources[entry.source][1] !== null).map((entry) => entry.id);
  check(!mal.length,`gemini: las nuevas salen «Pendiente de verificación · 1 fuente» con el informe sin enlace, capítulo 1 estimado (no consta) y sin +18${mal.length ? ' → ' + mal.join(', ') : ''}`);
  // Llevan el nombre de su elemento del catálogo con el sitio entre paréntesis, y
  // ese elemento las enlaza («Ver en el mapa»). El H-AT es un arma de tienda.
  const enlace = (id) => elementos.find((item) => item.ficha === id);
  const nombradas = fichas.filter((entry) => !enlace(entry.id) || !entry.title.startsWith(enlace(entry.id).nombre + ' (')).map((entry) => entry.id);
  check(fichas.length === 2 && !nombradas.length && byId.get('hauners-hat66').etiqueta === 'Arma de tienda' && enlace('hauners-hat66').tipo === 'normal',
    `gemini: el ’96 Pegassi Infernus y el Hauners H-AT llevan el nombre de su arma o vehículo del catálogo, que las enlaza, y el H-AT sale como «Arma de tienda»${nombradas.length ? ' → ' + nombradas.join(', ') : ''}`);
  check(!existsSync(join(root,'investigacion')),'gemini: el informe (gemini-21dic.json) no está en web/: vive en trabajo/, fuera del repositorio público');
  const {left,top,width,height} = worldBox;
  const sitio = fichas.filter((entry) => {
    const ancla = byId.get(anclasGemini[entry.id]);
    return !ancla || !entry.approx || !regions.includes(entry.region) || entry.region !== ancla.region || Math.hypot(ancla.x - entry.x,ancla.y - entry.y) > 12
      || !(entry.x >= left && entry.x <= left + width && entry.y >= top && entry.y <= top + height)
      || entries.some((other) => other !== entry && Math.hypot(other.x - entry.x,other.y - entry.y) < 2)
      || (entry.related ?? []).some((id) => !byId.has(id)) || /misión(?! secundaria)|vice6map/i.test(entry.body);
  }).map((entry) => entry.id);
  check(!sitio.length,`gemini: cada ficha nueva es zona aproximada, a 12 unidades o menos de su ancla y de su región, sin pisar otra, con enlaces que existen y sin misiones de la historia${sitio.length ? ' → ' + sitio.join(', ') : ''}`);

  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'gemini');
  const peticiones = [];
  page.on('request',(request) => { if (request.url().includes('/atlas-gemini.js')) peticiones.push(request.url()); });
  await page.goto(base + '/#explorar');
  await page.waitForSelector('html[data-catalogo="listo"] .map-point');
  const buscar = async (texto) => {
    await buscarEn(page,texto);
    await page.waitForTimeout(150);
    return page.locator('#results .result').evaluateAll((nodes) => nodes.map((node) => node.dataset.id));
  };
  const infernus = await buscar('Infernus');
  await page.locator('#results [data-id="infernus-96"]').click();
  await page.waitForSelector('#detail:not([hidden])');
  const ficha = page.locator('#detail');
  check(peticiones.length > 0 && infernus.includes('infernus-96') && (await ficha.locator('.trust-badge').textContent()) === 'Pendiente de verificación · 1 fuente'
    && await ficha.locator('.entry-sources a.source').count() === 0 && (await ficha.locator('.entry-sources span.source').textContent()).startsWith('Informe de Gemini (21/12/2026)')
    && (await ficha.textContent()).includes('Capítulo 1 (estimado)'),'gemini: con el catálogo llega el ’96 Pegassi Infernus, «Pendiente de verificación · 1 fuente», que nombra el informe sin enlace, con el capítulo 1 estimado');
  await page.waitForTimeout(800);
  await page.screenshot({path:shot('gemini-ficha.png')});
  await buscar('Hauners');
  await page.locator('#results [data-id="hauners-hat66"]').click();
  check((await ficha.locator('.related-entries').textContent()).includes('Conspiracist Type 9'),'gemini: el Hauners H-AT enlaza la Conspiracist Type 9 del catálogo, en el mismo búnker');
  const mahi = await buscar('Mahi Nipper');
  const lacewing = await buscar('Lacewing Maverick');
  check(JSON.stringify(mahi) === '["arma-mahi-nipper-38"]' && !lacewing.includes('lacewing-maverick'),
    `gemini: la Mahi Nipper .38 sale una sola vez en el mapa, la del catálogo, y el Lacewing Maverick (1 fuente en el catálogo) no tiene punto (${mahi.join(', ')})`);
  const donnie = await buscar("Donnie's Knife");
  await page.locator('#spoiler').click();
  const donnieSpoilers = await buscar("Donnie's Knife");
  const area = await page.locator('#results [data-id="arma-donnies-knife"] .result-area').textContent();
  await page.locator('#results [data-id="arma-donnies-knife"]').click();
  const badge = await ficha.locator('.content-badge').allTextContents();
  check(!donnie.length && donnieSpoilers.includes('arma-donnies-knife') && area.includes('Contiene spoilers') && JSON.stringify(badge) === '["Contiene spoilers"]',
    'gemini: Donnie’s Knife (capítulo 1, tras una misión de la historia) se oculta con «Sin spoilers» y, sin ese modo, lleva «Contiene spoilers»');
  await page.goto(base + '/#armas');
  await page.waitForSelector('#armas .item-card');
  await page.locator('#armas [data-cat-buscar]').fill("Donnie's Knife");
  await page.waitForTimeout(300);
  const tarjeta = await page.locator('#armas .item-card').filter({hasText:"Donnie's Knife"}).locator('.content-badge').allTextContents();
  check(JSON.stringify(tarjeta) === '["Contiene spoilers"]',`gemini: en el catálogo de armas, Donnie’s Knife lleva «Contiene spoilers» (${tarjeta.join(', ')})`);
  await page.evaluate(() => localStorage.setItem('gta6espa-atlas:hideSpoilers','true'));
  done();
  await context.close();

  // Un enlace compartido a una ficha de Gemini que ya está en el catálogo abre la del catálogo.
  const shared = await browser.newContext({viewport:{width:1440,height:900}});
  const sharedPage = await shared.newPage();
  const sharedDone = watch(sharedPage,'gemini enlace antiguo');
  await sharedPage.goto(base + '/?p=mahi-nipper#explorar');
  const abierta = await sharedPage.waitForFunction(() => document.querySelector('#detail:not([hidden])')?.textContent.includes('Mahi Nipper'),null,{timeout:8000}).then(() => true,() => false);
  check(abierta,'gemini: un enlace antiguo a la ficha «mahi-nipper» abre la Mahi Nipper .38 del catálogo');
  sharedDone();
  await shared.close();
}

// Duplicados (revisión del 22/12): cada arma o vehículo sale en una sola ficha
// del mapa entre las fijas, la ronda 3, el catálogo y el informe de Gemini. Se
// comparan los nombres sin marca, calibre, año, «GTA 6» ni lo que va entre
// paréntesis (salvo una numeración como «(2/4)»), y las fichas del mismo tipo a
// menos de 20 unidades cuando el nombre de una contiene el de la otra. Y la que
// queda conserva lo más estricto de cada fuente: si la ficha retirada o la fila
// de Gemini eran +18, de un capítulo mayor o con spoilers, también lo es.
const marcas = /\b(hawk and little|vom feuer|fortune and son|mason and keen|deever tech|zhang wu|adb|arras|bzi|duke|fairview|girardi|goodwin|hauners|hillinger|klose|kozlov|schlamm|scorpio|shrewsbury|wortham|albany|annis|benefactor|bf|bravado|brute|buckingham|canis|classique|coil|declasse|dinka|dundreary|emperor|enus|gallivanter|granforma|grotti|hvy|imponte|invetero|jobuilt|karin|lampadati|lure|maibatsu|mammoth|mtl|nagasaki|obey|ocelot|pegassi|pfister|piccia|principe|progen|schyster|shitzu|truffade|ubermacht|vapid|western|willard)\b/g;
const genericas = new Set(['de','del','la','el','los','las','en','y','and','the','of','pistola','revolver','subfusil','escopeta','rifle','fusil']);
const nombreObjeto = (text) => [...new Set(String(text ?? '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')
  .replace(/\((?!\d+\/\d+\))[^)]*\)/g,' ').replace(/[’'`]\d{2}\b/g,' ').replace(/[’'`]/g,'').replace(/&/g,' and ').replace(/\bgta\s*(6|vi)\b/g,' ')
  .replace(marcas,' ').replace(/(^|\s)\.\d+\b/g,' ').replace(/\b\d+\s*mm\b/g,' ').replace(/[^a-z0-9/]+/g,' ').trim().split(' ')
  .map((word) => word.replace(/(?<=\w\w)s$/,'')).filter((word) => word && !genericas.has(word)))].sort();

async function duplicados() {
  const datos = await import('../src/data.js');
  const ronda = await import('../src/atlas-ronda3.js');
  const {fichasCatalogo,armas,vehiculos} = await import('../src/catalogo.js');
  const informe = await import('../src/atlas-gemini.js');
  const fijas = await fichasFijas();
  const ids = new Set(fijas.map((entry) => entry.id));
  const antes = [...fijas,...fichasCatalogo.filter(([id]) => !ids.has(id)).map(datos.ficha)];
  const mapa = [...antes,...datos.sumarGemini(informe,antes)];
  const byId = new Map(mapa.map((entry) => [entry.id,entry]));
  const claves = mapa.map((entry) => nombreObjeto(entry.title));
  const contiene = (a, b) => a.length && b.length && (a.every((word) => b.includes(word)) || b.every((word) => a.includes(word)));
  const repetidas = [];
  mapa.forEach((a,i) => mapa.slice(i + 1).forEach((b,k) => {
    const [ka,kb] = [claves[i],claves[i + 1 + k]];
    if (a.type !== b.type) return;
    const igual = ka.length && ka.join(' ') === kb.join(' ');
    const cerca = ['weapon','vehicle'].includes(a.type) && Math.hypot(a.x - b.x,a.y - b.y) < 20 && contiene(ka,kb);
    if (igual || cerca) repetidas.push(`${a.id} = ${b.id}`);
  }));
  check(!repetidas.length,`duplicados: ningún arma ni vehículo sale en dos fichas del mapa (fijas, ronda 3, catálogo y Gemini: ${mapa.length} fichas)${repetidas.length ? ' → ' + repetidas.join(', ') : ''}`);

  // Lo que queda (ficha del mapa y su arma o vehículo del catálogo) frente a cada
  // fuente que lo nombra: la ficha retirada de la ronda 3 o la fila de Gemini.
  const elementos = [...armas,...vehiculos];
  const quedan = (id) => [byId.get(id),elementos.find((item) => item.id === id || (item.ficha && item.ficha === id))].filter(Boolean);
  const filaRonda3 = new Map(ronda.ronda3.map((fila) => [fila[0],datos.ficha(fila)]));
  const floja = (origen, cosa) => (origen.adulto && !cosa.adulto) || (origen.capitulo ?? 1) > (cosa.capitulo ?? 1)
    || (origen.spoiler && !cosa.spoiler && (cosa.capitulo ?? 1) <= 1);
  const sustituidas = Object.entries(ronda.sustituidas);
  const malRetiradas = sustituidas.filter(([id,queda]) => byId.has(id) || !byId.has(queda) || !filaRonda3.has(id)
    || quedan(queda).some((cosa) => floja(filaRonda3.get(id),cosa))).map(([id]) => id);
  check(sustituidas.length >= 6 && sustituidas.every(([id]) => ronda.retiradas.includes(id)) && !malRetiradas.length,
    `duplicados: las ${sustituidas.length} fichas de la ronda 3 que repetían el catálogo se retiran, y la que queda (y su arma o vehículo) conserva su +18, su capítulo y sus spoilers${malRetiradas.length ? ' → ' + malRetiradas.join(', ') : ''}`);
  const malGemini = Object.entries(informe.enCatalogo).filter(([id,queda]) => !quedan(queda).length
    || quedan(queda).some((cosa) => floja(informe.opcionesGemini[id],cosa))).map(([id]) => id);
  const adultas = Object.keys(informe.enCatalogo).filter((id) => informe.opcionesGemini[id].adulto).length;
  check(!malGemini.length,`duplicados: las ${adultas} filas +18 del informe de Gemini que ya están en el catálogo siguen +18 en su ficha y en su arma o vehículo, con su capítulo y sus spoilers${malGemini.length ? ' → ' + malGemini.join(', ') : ''}`);
  const little = [byId.get('arma-little-friend-w-10'),elementos.find((item) => item.ficha === 'arma-little-friend-w-10')];
  check(informe.enCatalogo['little-friend-w10'] === 'arma-little-friend-w-10' && !byId.has('scarface-sunlite') && little.every((cosa) => cosa?.adulto && cosa.capitulo === 3)
    && claves.filter((clave) => clave.join(' ') === nombreObjeto('Little Friend W-10').join(' ')).length === 1,
    'duplicados: Little Friend W-10 queda en una sola ficha, +18 y del capítulo 3, en el mapa y en el catálogo');
}

// Enlaces antiguos (?p=) y «Mi partida» con ids del informe de Gemini que se
// publicaron el 21/12 o de fichas retiradas por repetidas; y la ficha a 360 px.
async function enlacesAntiguos(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'enlaces antiguos');
  const avisa = (texto) => page.waitForFunction((texto) => document.querySelector('#toast.visible')?.textContent === texto,texto,{timeout:8000}).then(() => true,() => false);

  // Una ficha +18 (y del capítulo 3): pide la confirmación de «+18» como cualquier otra.
  await page.goto(base + '/?p=little-friend-w10');
  const aviso18 = await avisa('La ubicación es +18 y tiene spoilers. Activa «+18» y los spoilers en el mapa para verla.');
  const oculta = await page.locator('#detail').isHidden();
  await page.locator('#adult').click();
  const pide = await page.locator('#adult-dialog').isVisible();
  await page.locator('#adult-confirm').click();
  const faltanSpoilers = await avisa('La ubicación incluye spoilers. Actívalos en el mapa para verla.');
  const sigueOculta = await page.locator('#detail').isHidden();
  await page.locator('#spoiler').click();
  await page.waitForSelector('#detail:not([hidden])',{timeout:8000}).catch(() => {});
  const little = await page.locator('#detail').textContent();
  const marcas18 = await page.locator('#detail .content-badge').allTextContents();
  check(aviso18 && oculta && pide && faltanSpoilers && sigueOculta && little.includes('Little Friend W-10') && marcas18.includes('+18') && marcas18.some((texto) => texto.includes('Capítulo 3')),
    `enlaces antiguos: ?p=little-friend-w10 no abre nada hasta confirmar «+18» y, por su capítulo 3, quitar «Sin spoilers»; después abre la Little Friend W-10 del catálogo (${marcas18.join(', ')})`);

  // Sin punto en el mapa: abre la tarjeta del catálogo.
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + '/?p=dazzler-dw9');
  const dazzler = await page.waitForFunction(() => location.hash === '#armas' && document.querySelector('#item-arma-dazzler-dw-9.is-destacado')?.offsetParent,null,{timeout:8000}).then(() => true,() => false);
  await page.waitForTimeout(400);
  const foco = await page.evaluate(() => document.activeElement?.id);
  check(dazzler && foco === 'item-arma-dazzler-dw-9',`enlaces antiguos: ?p=dazzler-dw9 (sin punto en el mapa) abre «Armas» con la tarjeta de la Dazzler DW-9 marcada y con el foco (#${foco})`);
  await page.goto(base + '/?p=monster-futo');
  const futoAviso = await avisa('Este vehículo incluye spoilers. Actívalos para verlo.');
  const enVehiculos = await page.evaluate(() => location.hash);
  await page.locator('#vehiculos [data-toggle="spoiler"]').click();
  const futo = await page.waitForSelector('#item-veh-monster-futo.is-destacado',{timeout:8000}).then(() => true,() => false);
  check(futoAviso && enVehiculos === '#vehiculos' && futo,'enlaces antiguos: ?p=monster-futo (capítulo 3, sin punto) abre «Vehículos», avisa de los spoilers y, al activarlos, marca su tarjeta');
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + '/?p=ficha-que-no-existe');
  check(await avisa('Ese enlace es de una ficha que ya no está en el atlas.'),'enlaces antiguos: un enlace a una ficha que ya no existe lo dice con un aviso breve');

  // «Mi partida»: los ids de Gemini y de las retiradas pasan a los del catálogo.
  const ruta = {id:'personal-0123456789ab',title:'Ruta antigua',stops:['mahi-nipper','vice-beach']};
  await page.evaluate((ruta) => localStorage.setItem('gta6espa-atlas:progress',JSON.stringify({
    saved:['mahi-nipper','little-friend-w10'],visited:['dazzler-dw9','scarface-sunlite','mahi-nipper','vice-beach'],routes:[ruta],savedRoutes:[]})),ruta);
  await page.goto(base + '/#mi-partida');
  await page.reload();
  await page.waitForSelector('html[data-catalogo="listo"]');
  await page.waitForTimeout(300);
  const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('gta6espa-atlas:progress')));
  const lista = await page.locator('#progress-saved').textContent();
  check(JSON.stringify(guardado.saved) === '["arma-mahi-nipper-38","arma-little-friend-w-10"]'
    && JSON.stringify(guardado.visited) === '["arma-dazzler-dw-9","arma-little-friend-w-10","arma-mahi-nipper-38","vice-beach"]'
    && JSON.stringify(guardado.routes[0]?.stops) === '["arma-mahi-nipper-38","vice-beach"]' && lista.includes('Mahi Nipper .38'),
    `enlaces antiguos: «Mi partida» pasa a los del catálogo los ids de Gemini y de las retiradas (guardados, encontrados y paradas), los guarda y enseña la Mahi Nipper .38 (${guardado.saved.join(', ')})`);

  // Las 2 fichas nuevas de Gemini, enlazadas desde su arma o vehículo del catálogo.
  const verEnMapa = async (vista, busqueda, id) => {
    await page.goto(base + '/#' + vista);
    await page.waitForSelector(`#${vista} .item-card`);
    await page.locator(`#${vista} [data-cat-buscar]`).fill(busqueda);
    await page.waitForTimeout(300);
    return page.locator(`#item-${id} [data-point]`).getAttribute('data-point',{timeout:3000}).catch(() => null);
  };
  const infernus = await verEnMapa('vehiculos','Pegassi Infernus','veh-base-96-pegassi-infernus');
  const hat = await verEnMapa('armas','Hauners H-AT','arma-hauners-h-at');
  check(infernus === 'infernus-96' && hat === 'hauners-hat66',`gemini: el ’96 Pegassi Infernus y el Hauners H-AT del catálogo tienen «Ver en el mapa» hacia su ficha nueva (${infernus}, ${hat})`);
  done();
  await context.close();

  // A 360 px: botones de la ficha y fichas relacionadas de 44 px, y crédito del mapa de 12 px o más.
  const movil = await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const phone = await movil.newPage();
  const phoneDone = watch(phone,'ficha a 360 px');
  await phone.goto(base + '/?p=hauners-hat66');
  await phone.waitForSelector('#detail:not([hidden])',{timeout:10000}).catch(() => {});
  await phone.waitForTimeout(600);
  const medidas = await phone.evaluate(() => ({
    acciones:[...document.querySelectorAll('#detail .detail-actions .minor')].map((node) => Math.round(node.getBoundingClientRect().height)),
    relacionadas:[...document.querySelectorAll('#detail .related-entries .minor')].map((node) => Math.round(node.getBoundingClientRect().height)),
    credito:parseFloat(getComputedStyle(document.querySelector('#map-credit')).fontSize),
    texto:document.querySelector('#detail').textContent
  }));
  check(medidas.acciones.length >= 3 && medidas.relacionadas.length >= 1 && [...medidas.acciones,...medidas.relacionadas].every((alto) => alto >= 44),
    `ficha a 360 px: «Guardar», «Añadir a ruta», «Enlace» y la ficha relacionada miden 44 px de alto o más (${medidas.acciones.join(', ')} · ${medidas.relacionadas.join(', ')})`);
  await phone.goto(base + '/?p=pelican-safe');
  await phone.waitForSelector('#detail:not([hidden]) [data-action="code"]',{timeout:10000}).catch(() => {});
  await phone.waitForTimeout(600);
  const tactiles = await phone.evaluate(() => ['visit','code','close'].map((accion) => {
    const caja = document.querySelector(`#detail [data-action="${accion}"]`)?.getBoundingClientRect();
    return caja ? [Math.round(caja.width),Math.round(caja.height)] : [0,0];
  }));
  check(tactiles.every(([ancho,alto]) => ancho >= 44 && alto >= 44),`ficha a 360 px: «Marcar como encontrado», «Mostrar código» y «Cerrar ficha» miden 44 px o más (${tactiles.map((caja) => caja.join('×')).join(', ')})`);
  check(medidas.credito >= 12,`mapa a 360 px: el crédito «${mapCredit}» va a ${medidas.credito} px (12 o más)`);
  check(medidas.texto.includes('Hauners H-AT (gratis en el búnker de Balsero)') && medidas.texto.includes('Arma de tienda · Armas pesadas · Capítulo 1 (estimado)')
    && !medidas.texto.includes('Arma única') && medidas.texto.includes('Pendiente de verificación · 1 fuente'),
    'gemini: el Hauners H-AT sale como «Arma de tienda» (no «Arma única»), con el capítulo 1 estimado y «Pendiente de verificación · 1 fuente»');
  await phone.screenshot({path:shot('ficha-360.png')});
  phoneDone();
  await movil.close();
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
  const fichas = filas.filter(([id]) => !retiradas.includes(id)).map(([id]) => byId.get(id));
  check(filas.length === 362 && fichas.length === 356 && fichas.every(Boolean) && retiradas.every((id) => !byId.has(id)) && Object.keys(correccionesRonda3).every((id) => byId.has(id)),
    `ronda 3: 362 fichas nuevas (${filas.length - fichas.length} retiradas por repetir el catálogo), ${retiradas.length} retiradas en total y ${Object.keys(correccionesRonda3).length} correcciones aplicadas`);
  check(fichas.every((entry) => ['reported','single'].includes(entry.trust) && entry.approx),'ronda 3: ninguna ficha nueva sale como «Confirmado»; son «Probable» o «una fuente» y zona aproximada');
  const sinFuente = fichas.filter((entry) => [entry.source,...(entry.evidence ?? [])].some((key) => !sources[key]) || (entry.trust === 'reported' && 1 + (entry.evidence?.length ?? 0) < 2)).map((entry) => entry.id);
  check(!sinFuente.length,`ronda 3: cada ficha nombra fuentes que existen (2 si es «Probable»)${sinFuente.length ? ' → ' + sinFuente.slice(0,5).join(', ') : ''}`);
  const todas = {...sources,...catalogoSources};
  const ids = new Set(entries.map((entry) => entry.id));
  const nuevas = fichasCatalogo.filter(([id]) => !ids.has(id));
  const rotas = nuevas.filter(([,,,,,,,source,options = {}]) => [source,...(options.fuentes ?? [])].filter(Boolean).some((key) => !todas[key])).map(([id]) => id);
  check(nuevas.length > 200 && !rotas.length,`catálogo: ${nuevas.length} fichas de armas, vehículos y aeronaves se suman al mapa con fuentes válidas${rotas.length ? ' → ' + rotas.slice(0,5).join(', ') : ''}`);
  // Las 2 fichas nuevas del informe de Gemini también se enlazan desde el catálogo.
  const datosMapa = await import('../src/data.js');
  const deGemini = datosMapa.sumarGemini(await import('../src/atlas-gemini.js'),[...entries,...nuevas.map(datosMapa.ficha)]);
  const enlazadas = [...armas,...vehiculos].filter((item) => item.ficha && !ids.has(item.ficha) && !fichasCatalogo.some(([id]) => id === item.ficha)
    && !deGemini.some((entry) => entry.id === item.ficha)).map((item) => item.id);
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
  // Capítulo, spoiler y +18 coherentes: el elemento del catálogo, su ficha del
  // mapa y, si es botín de una operación ilegal, la operación (capítulo 2 y +18).
  const {ficha} = await import('../src/data.js');
  const {emisoras} = await import('../src/radio.js');
  const mapa = new Map([...fichasCatalogo.map((fila) => [fila[0],ficha(fila)]),...entries.map((entry) => [entry.id,entry]),...deGemini.map((entry) => [entry.id,entry])]);
  const igual = (item,entry) => (item.capitulo ?? 1) === entry.capitulo && Boolean(item.adulto) === entry.adulto && Boolean(item.spoiler) === Boolean(entry.spoiler);
  const distintos = [...armas,...vehiculos,...emisoras].filter((item) => {
    const entry = mapa.get(item.ficha ?? item.id);
    return entry && (item.ficha || emisoras.includes(item)) && !igual(item,entry);
  }).map((item) => item.id);
  check(!distintos.length,`catálogo: cada arma, vehículo o emisora con ficha lleva su mismo capítulo, spoiler y +18${distintos.length ? ' → ' + distintos.slice(0,5).join(', ') : ''}`);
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
    await buscarEn(page,'Ficha de prueba');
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
  const armasVisibles = (safe,adult) => armas.filter((item) => (!safe || (!item.spoiler && (item.capitulo ?? 1) <= 1)) && (adult || !item.adulto)).length;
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
  await buscarEn(page,'');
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

// Compilación de Cloudflare sin comunidad: rutas que no son archivos,
// cabeceras, assetlinks y el recorrido de la v4 (inicio, mapa desde el acceso
// «Mapa», catálogos y «Mi partida») sin «Comunidad», «Hallazgos» ni «Iniciar
// sesión» a 1280, 768 y 360 px.
async function cloudflare(browser) {
  const get = (path,method = 'GET') => fetch(cloudflareBase + path,{method,redirect:'manual'});
  const links = await get('/.well-known/assetlinks.json');
  check(links.status === 200 && links.headers.get('content-type')?.startsWith('application/json')
    && await links.text() === readFileSync(join(root,'src/.well-known/assetlinks.json'),'utf8'),
    `cloudflare: /.well-known/assetlinks.json responde ${links.status} en JSON, sin redirección y con las huellas de src/`);
  const api = await Promise.all([get('/api/community'),get('/api/community/session'),get('/api/community','POST')]);
  const errors = await Promise.all(api.map((response) => response.json().then((body) => body.error,() => null)));
  check(api.every((response,i) => response.status === 404 && response.headers.get('content-type')?.startsWith('application/json') && errors[i]),
    `cloudflare: /api/* responde 404 en JSON (${api.map((response) => response.status).join(', ')})`);
  const signin = await get('/signin-with-chatgpt?return_to=%2F%3Faportar%3D1%23hallazgos');
  check(signin.status === 302 && signin.headers.get('location') === cloudflareBase + '/','cloudflare: /signin-with-chatgpt redirige a /');
  const hidden = ['/server/index.js','/revision.html','/review.js','/normas-comunidad.html','/privacidad-sin-comunidad.html','/_headers','/.assetsignore'];
  const statuses = await Promise.all(hidden.map(async (path) => (await get(path,'HEAD')).status));
  const missing = await get('/no-existe-en-el-atlas');
  const missingText = await missing.text();
  check(missing.status === 404 && missing.headers.get('content-type')?.startsWith('text/html') && missingText.includes(aviso) && missingText.includes('Volver al atlas'),
    'cloudflare: la página 404 lleva el aviso «Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive»');
  check(statuses.every((status) => status === 404),`cloudflare: no se publican server/, la revisión, las normas ni la configuración (${statuses.join(', ')})`);
  const home = await get('/');
  const header = (name) => home.headers.get(name) ?? '';
  check(home.status === 200 && header('x-content-type-options') === 'nosniff' && header('referrer-policy') === 'strict-origin-when-cross-origin'
    && header('x-robots-tag').includes('noindex') && (await home.text()).includes('<meta name="robots" content="noindex'),
    'cloudflare: la página de inicio lleva nosniff, Referrer-Policy y noindex (meta y cabecera)');
  const font = await get('/assets/inter.woff2','HEAD');
  const sw = await get('/sw.js','HEAD');
  check(font.headers.get('cache-control') === 'public, max-age=2592000' && sw.status === 200 && sw.headers.get('content-type')?.includes('javascript'),
    'cloudflare: caché de 30 días en /assets/ y /sw.js servido como JavaScript');
  if (withMedia) {
    const photo = await get('/medios/' + readdirSync(join(cloudflareDist,'medios')).find((name) => name.endsWith('.webp')),'HEAD');
    const index = await get('/medios/medios.json','HEAD');
    check(photo.status === 200 && photo.headers.get('cache-control') === 'public, max-age=2592000' && index.status === 200 && !index.headers.get('cache-control')?.includes('2592000'),
      'cloudflare: caché de 30 días en las fotos de /medios/, pero no en medios.json');
  }
  if (withMap) {
    const folder = readdirSync(join(cloudflareDist,'medios')).find((name) => /^mapa-[0-9a-f]{8}$/.test(name));
    const tile = await get(`/medios/${folder}/4/5-7.webp`,'HEAD');
    const index = await get('/medios/mapa.json','HEAD');
    check(tile.status === 200 && tile.headers.get('content-type') === 'image/webp' && tile.headers.get('cache-control') === 'public, max-age=2592000'
      && index.status === 200 && !index.headers.get('cache-control')?.includes('2592000'),
      'cloudflare: las teselas del mapa oficial (carpeta versionada) llevan 30 días de caché y mapa.json no');
  }
  const privacy = await fetch(cloudflareBase + '/privacidad.html');
  const policy = await privacy.text();
  check(privacy.ok && policy.includes('Sin cuentas ni datos personales en el servidor') && policy.includes('almacenamiento local') && !/ChatGPT|aportaci|moderaci|hallazgo/i.test(policy),
    'cloudflare: privacidad.html dice que no hay cuentas ni datos en el servidor, solo el progreso en el navegador');

  const banned = /comunidad|hallazgo|iniciar sesión|aportaci|moderaci|sugerir corrección|enviar aviso/i;
  for (const [width,height] of [[1280,800],[768,1024],[360,800]]) {
    const label = `sin comunidad ${width} px`;
    const mobile = width <= 760;
    const context = await browser.newContext({viewport:{width,height},...(mobile ? {isMobile:true,hasTouch:true,deviceScaleFactor:2} : {})});
    const page = await context.newPage();
    const done = watch(page,label);
    const requests = [];
    page.on('request',(request) => {
      const {pathname} = new URL(request.url());
      if (pathname.startsWith('/api/') || pathname.startsWith('/signin-with-chatgpt')) requests.push(pathname);
    });
    const seen = [];
    const overflowing = [];
    let dead = 0;
    let armasListas = false;
    let hallazgos = '';
    for (const path of ['/','/#explorar','/#guias','/#armas','/#vehiculos','/#personajes','/#emisoras','/#regiones','/#rutas','/#mi-partida','/#hallazgos']) {
      await page.goto(cloudflareBase + path);
      await page.reload();
      await page.waitForTimeout(400);
      // Los catálogos llegan bajo demanda con import() también en el Worker.
      if (path === '/#armas') armasListas = await page.waitForSelector('#armas .item-card',{timeout:8000}).then(() => true,() => false);
      if (path === '/#hallazgos') hallazgos = await page.evaluate(() => location.hash);
      await page.evaluate(() => document.querySelectorAll('details').forEach((node) => { node.open = true; }));
      const match = (await page.evaluate(() => document.body.innerText)).match(banned);
      if (match) seen.push(`${path}: «${match[0]}»`);
      dead += await page.locator('a[href*="hallazgos"], a[href*="signin-with-chatgpt"], a[href*="revision.html"], a[href*="normas-comunidad"], .top-community, #new-find, #find-dialog, #report-dialog').count();
      const [scroll,inner] = await page.evaluate(() => [document.documentElement.scrollWidth,innerWidth]);
      if (scroll > inner) overflowing.push(`${path} (${scroll} > ${inner})`);
    }
    check(armasListas && hallazgos === '#inicio',`${label}: el catálogo de armas carga bajo demanda y #hallazgos, que no existe, lleva al inicio (${hallazgos})`);
    await page.goto(cloudflareBase + '/');
    await page.waitForSelector('#inicio-cifras li');
    const accesos = await page.locator('#accesos [data-acceso]').count();
    const cifras = await page.locator('#inicio-cifras').textContent();
    check(accesos === 6 && !banned.test(cifras),`${label}: el inicio enseña los 6 accesos y sus cifras, sin «Hallazgos de la comunidad»`);
    const trigger = page.locator('[data-app-menu]:visible');
    if (await trigger.count()) await trigger.first().click();
    else await page.evaluate(() => document.querySelector('#app-menu').showModal());
    const menu = (await page.locator('#app-menu .app-menu-links a').allTextContents()).map((text) => text.trim());
    check(['Armas','Vehículos','Personajes','Emisoras','Regiones','Rutas','Privacidad'].every((text) => menu.includes(text)) && !menu.some((text) => banned.test(text)),
      `${label}: el menú «Más» enlaza las secciones y la privacidad, sin «Hallazgos» ni «Normas de la comunidad» (${menu.join(', ')})`);
    await page.keyboard.press('Escape');

    // En la v4 se llega al mapa desde el acceso «Mapa» del inicio.
    await page.locator('#accesos [data-acceso="mapa"]').click();
    await page.waitForSelector('.map-point:not([hidden])');
    check(await page.evaluate(() => document.documentElement.dataset.view) === 'map',`${label}: el acceso «Mapa» del inicio abre el mapa`);
    if (withMap) {
      const oficial = await page.waitForSelector('#viewport.official-map',{timeout:10000}).then(() => true,() => false);
      check(oficial && await page.locator('#map-credit').isVisible() && (await page.locator('#map-credit').textContent()).trim() === mapCredit,
        `${label}: el mapa usa ${mapaJuego ? 'el mapa del juego' : 'el póster oficial'} con «${mapCredit}»`);
    }
    if (mobile) {
      await page.locator('#mobile-filters').click();
      await page.waitForTimeout(400);
    }
    await buscarEn(page,'Vice Beach');
    await page.locator('#results [data-id="vice-beach"]').click();
    await page.waitForSelector('#detail:not([hidden])');
    check((await page.locator('#detail').textContent()).includes('Vice Beach') && await page.locator('#detail [data-action="save"]').count() === 1
      && await page.locator('#detail [data-action="correction"]').count() === 0,`${label}: el mapa abre la ficha con «Guardar» y sin «Sugerir corrección»`);
    await page.locator('#detail [data-action="visit"]').click();
    await page.locator('#detail [data-action="save"]').click();
    await page.waitForTimeout(300);
    await page.screenshot({path:shot(`cloudflare-ficha-${width}.png`)});
    await page.goto(cloudflareBase + '/#mi-partida');
    await page.reload();
    await page.waitForSelector('#progress-overview h3');
    const progress = await page.locator('#progress-overview').textContent();
    const saved = await page.locator('#progress-saved').textContent();
    check(/(^|\D)1 de \d+ fichas encontradas/.test(progress) && saved.includes('Vice Beach'),`${label}: «Mi partida» conserva tras recargar la ficha encontrada y la guardada`);
    await page.screenshot({path:shot(`cloudflare-partida-${width}.png`)});

    check(!seen.length,`${label}: no se ve «Comunidad», «Hallazgos», «Iniciar sesión» ni nada de aportaciones o moderación${seen.length ? ' → ' + seen.join(' | ') : ''}`);
    check(!dead,`${label}: no hay enlaces a Hallazgos, al inicio de sesión, a la revisión ni a las normas (${dead})`);
    check(!overflowing.length,`${label}: sin desbordamiento horizontal${overflowing.length ? ' → ' + overflowing.join(', ') : ''}`);
    check(!requests.length,`${label}: ninguna petición a /api/ ni a /signin-with-chatgpt${requests.length ? ' → ' + [...new Set(requests)].join(', ') : ''}`);
    done();
    await context.close();
  }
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

// Capas de GTAVIMap, fase 1 (Pablo, 23/12): el archivo generado, sus límites
// (nada de `fuera`, nada con Lucia o Jason, crédito) y el mapa con las capas:
// contadores por capa, +18 y «Sin spoilers» por defecto, puntos enlazados con
// fichas que no se pintan dos veces, «hecho» guardado en el dispositivo y
// fluidez con todas las capas encendidas.
const capasArchivo = new URL('../src/datos/gtavimap-fase1.json',import.meta.url);
const trabajoGtavimap = new URL('../../trabajo/gtavimap/',import.meta.url);
// Las 20 claves que la clasificación del 23/12 deja fuera (por si no está trabajo/).
const fueraConocidos = ['meditation_jasons_house','easter_egg_key_lento_los_santos_gps','watch_ark_royal_ashore_silver_beach','readable_ashes_of_glory_06',
  'readable_lethal_by_design_05','readable_body_copy_01','weapon_low_point_nipper_38','weapon_gils_kalinga_50','weapon_dwnplys_k17','weapon_rauls_1922',
  'weapon_brians_1922','weapon_montys_1922','weapon_donnies_h_l_38','weapon_roxys_w_10','weapon_bae_luxes_w_10','weapon_tyrones_w_10','weapon_rauls_cqb_556',
  'weapon_rauls_heist_556','weapon_bae_luxes_bat','weapon_donnies_knife'];
// Fuera por nombrar (o por el texto de su capa) a Lucia o Jason.
// Fichas que GTAVIMap pondría lejos del sitio que nombra su texto (2 fuentes):
// clasificacion.json → no_mover (23/12). Se usa si no hay trabajo/gtavimap.
const noMoverConocidos = ['veh-diamond-jubilee','veh-cherry-popper-boxville','pns-salton','veh-bloodbath-phoenix','veh-revenant-gauntlet','veh-yesteryear-boomazoom',
  'thicc-herbie-scan','ride-free','hamlet-bmx'];
const fueraProtagonistas = ['easter_egg_ghost_ship_lighthouse','easter_egg_ghost_ship_journal','easter_egg_ghost_ship_wreck','waink_st_lucia_lighthouse'];
const idCapa = (clave) => 'gv-' + clave.replace(/^native_/,'').toLowerCase().replace(/_/g,'-');

async function capasGtavimap(browser) {
  const texto = readFileSync(capasArchivo,'utf8');
  const datos = JSON.parse(texto);
  const puntos = datos.capas.flatMap((capa) => capa.puntos.map((punto) => ({capa,id:punto[0],x:punto[1],y:punto[2],nombre:punto[3],capitulo:punto[4],marcas:punto[5],texto:punto[6],ficha:punto[7]})));
  // Totales fijos de la importación revisada del 23/12: solo cambian con una
  // importación nueva (npm run gtavimap:importar) que se haya revisado.
  check(datos.capas.length === 186 && puntos.length === 4406,`gtavimap: el archivo trae 186 capas y 4406 puntos (${datos.capas.length} y ${puntos.length})`);
  check(datos.capas.every((capa) => capa.total === capa.puntos.length && capa.total > 0),'gtavimap: el total de cada capa es el número de puntos que trae');
  const ids = new Set(puntos.map((punto) => punto.id));
  check(ids.size === puntos.length && puntos.every((punto) => /^gv-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(punto.id)),'gtavimap: los ids son únicos y válidos para «Mi partida» (gv-…)');
  check(puntos.every((punto) => punto.x >= 29 && punto.x <= 847 && punto.y >= 30 && punto.y <= 1169 && Math.round(punto.x * 10) === punto.x * 10 && Math.round(punto.y * 10) === punto.y * 10),
    'gtavimap: todos los puntos caen en el marco del mapa (29/30/818/1139), redondeados a 0,1');
  check(!/"(z|screenshot|descriptionI18nKey|markers)"\s*:/.test(texto),'gtavimap: sin z, capturas ni descripciones de GTAVIMap en el archivo');
  check(datos.credito === 'Datos: GTAVIMap' && datos.enlace === 'https://jeanropke.github.io/GTAVIMap/','gtavimap: el archivo lleva el crédito «Datos: GTAVIMap» con su enlace');
  const ajustes = readFileSync(new URL('../src/atlas-gtavimap-ajustes.js',import.meta.url),'utf8');
  const protagonistas = /luc[ií]a|jason/i;
  check(!protagonistas.test(texto) && !protagonistas.test(ajustes),'gtavimap: ni Lucia ni Jason en ningún id, nombre o texto (ni en las correcciones)');
  const trabajo = existsSync(new URL('clasificacion.json',trabajoGtavimap));
  const clasificacion = trabajo ? JSON.parse(readFileSync(new URL('clasificacion.json',trabajoGtavimap),'utf8')) : null;
  const fuera = clasificacion ? clasificacion.puntos.fuera : fueraConocidos;
  const noMover = clasificacion ? clasificacion.no_mover.map(({id}) => id) : noMoverConocidos;
  const dentro = [...fuera,...fueraProtagonistas].filter((clave) => ids.has(idCapa(clave)));
  check(!dentro.length,`gtavimap: no entra ninguno de los ${fuera.length} puntos que la clasificación deja fuera ni los de Lucia o Jason${dentro.length ? ' → ' + dentro.join(', ') : ''}`);
  const enlazados = puntos.filter((punto) => punto.ficha);
  const datosAtlas = await import('../src/data.js');
  const catalogo = await import('../src/catalogo.js');
  const fijas = await fichasFijas();
  const conocidas = new Set([...fijas.map((entry) => entry.id),...catalogo.fichasCatalogo.map(([id]) => id)]);
  const gemini = datosAtlas.sumarGemini(await import('../src/atlas-gemini.js'),[...fijas,...catalogo.fichasCatalogo.map(datosAtlas.ficha)]);
  for (const entry of gemini) conocidas.add(entry.id);
  check(enlazados.length === 300 && enlazados.every((punto) => conocidas.has(punto.ficha)),`gtavimap: los ${enlazados.length} puntos que son una ficha del Atlas apuntan a una ficha que existe`);
  // Regiones (Pablo, 25/12): sin límites dibujados, una ficha cuya región no
  // comparte ninguna de sus 9 vecinas del mapa está casi seguro en la región
  // equivocada (atlas-regiones.js y las reglas de frontera del README).
  {
    const {regionesCorregidas} = await import('../src/atlas-regiones.js');
    const vistas = new Set();
    const todas = [...fijas,...catalogo.fichasCatalogo.map(datosAtlas.ficha),...gemini].filter((entry) => !vistas.has(entry.id) && vistas.add(entry.id));
    const solas = todas.filter((entry) => !todas.filter((otra) => otra !== entry)
      .sort((a,b) => Math.hypot(a.x - entry.x,a.y - entry.y) - Math.hypot(b.x - entry.x,b.y - entry.y))
      .slice(0,9).some((otra) => otra.region === entry.region));
    check(!solas.length && todas.every((entry) => datosAtlas.regions.includes(entry.region)),
      `regiones: todas las fichas llevan una de las 8 regiones y ninguna queda sin vecinas de su región${solas.length ? ' → ' + solas.map((entry) => `${entry.id} (${entry.region})`).join(', ') : ''}`);
    check(Object.entries(regionesCorregidas).every(([id,region]) => vistas.has(id) && datosAtlas.regions.includes(region) && todas.find((entry) => entry.id === id).region === region),
      `regiones: las ${Object.keys(regionesCorregidas).length} correcciones de atlas-regiones.js apuntan a fichas que existen y se aplican`);
  }
  // Fichas ancla de cada regla de frontera, escritas aparte de atlas-regiones.js:
  // si se deshace una corrección o se rompe una regla, falla aquí.
  {
    const anclas = {
      'Leonida Norte':['bonanza','tallaloko','bonanza-giant-scan','scan-outlaws-cabin','op-carter-mining-boathouse','arma-tallaloko-knife','arma-marabunta-grande-type-9','air-lummox','haunted-car'],
      'Mount Kalaga':['paper-mill-scan','manifest-canyon','scan-lovers-lookout','arma-redneck-w-22','scan-monument-of-leonidan-supremacy','med-red-rocks','arma-hellspawn-comshot-12','featherstone','tatmag-even-death-cant-part-us-one-life-one-love'],
      'Ambrosia':['state-prison','ammu-tactical-outlet-guns','veh-sludge-wraith-injection','veh-wymans-67-dominator-buggy'],
      'Vice City':['bugstars-burrito','arma-turnt-nipper-38','veh-driveshaft-sovereign','veh-elven-queen-youga','veh-acid-youga','veh-pacific-manchez','arma-chronic-vatra','ammu-richardson-hunting-supplies','veh-gator-shack-bison'],
      'Leonida Keys':['scan-triangler-sculpture'],
      'Grassrivers':['bobcat-key','scan-vibrant-pond','scan-buckskin-swamp-totem','grassrivers-visitor-center'],
      'Costa Este':['mod-one-eyed-willies','sf-freddie','veh-freddies-dubsta','mount-hailes']
    };
    const {regionesCorregidas} = await import('../src/atlas-regiones.js');
    const porId = new Map([...fijas,...catalogo.fichasCatalogo.map(datosAtlas.ficha)].map((entry) => [entry.id,entry.region]));
    const mal = Object.entries(anclas).flatMap(([region,lista]) => lista.filter((id) => porId.get(id) !== region).map((id) => `${id} (${porId.get(id)})`));
    const sinAncla = Object.keys(regionesCorregidas).filter((id) => !Object.values(anclas).flat().includes(id));
    check(!mal.length && !sinAncla.length,`regiones: las ${Object.values(anclas).flat().length} fichas ancla de las reglas de frontera están en su región${[...mal,...sinAncla].length ? ' → ' + [...mal,...sinAncla].join(', ') : ''}`);
  }
  const {correccionesGtavimap,lejanasGtavimap,dudosasGtavimap} = await import('../src/atlas-gtavimap-ajustes.js');
  const corregidas = Object.keys(correccionesGtavimap);
  const movidas = [...fijas,...catalogo.fichasCatalogo.map(datosAtlas.ficha)].filter((entry) => correccionesGtavimap[entry.id]);
  check(corregidas.length === 310 && corregidas.every((id) => conocidas.has(id)) && movidas.every((entry) => entry.posicionGtavimap && entry.x === correccionesGtavimap[entry.id].x && entry.y === correccionesGtavimap[entry.id].y)
    && lejanasGtavimap.length === 3 && lejanasGtavimap.every((id) => correccionesGtavimap[id]) && dudosasGtavimap.length === 13 && !dudosasGtavimap.some((id) => correccionesGtavimap[id]),
    `gtavimap: ${corregidas.length} fichas pasan a la posición de GTAVIMap (${lejanasGtavimap.length} lejanas para revisar) y las ${dudosasGtavimap.length} dudosas no se tocan`);
  const quietas = [...fijas,...catalogo.fichasCatalogo.map(datosAtlas.ficha)].filter((entry) => noMover.includes(entry.id));
  check(noMover.length === 9 && !noMover.some((id) => id in correccionesGtavimap) && noMover.every((id) => dudosasGtavimap.includes(id))
    && quietas.length === noMover.length && quietas.every((entry) => !entry.posicionGtavimap),
    `gtavimap: ninguna de las ${noMover.length} fichas de no_mover (su texto nombra otro sitio) está en las correcciones; van en las dudosas y conservan su posición`);
  // Estado (revisión del 23/12): «Probable» pide 2 fuentes contando GTAVIMap.
  // Una capa con menos queda «pendiente de verificación», con todos sus puntos.
  const flojas = datos.capas.filter((capa) => capa.fuentes.length < 2 && (capa.estado !== 'pendiente' || !capa.pendiente || capa.puntos.some((punto) => !punto[5].includes('p'))));
  check(!flojas.length && datos.capas.every((capa) => ['probable','pendiente'].includes(capa.estado)) && datos.capas.filter((capa) => capa.fuentes.length < 2).length === 26,
    `gtavimap: ninguna capa ni punto con menos de 2 fuentes (contando GTAVIMap) sale como «Probable» u oficial; las 26 capas de 1 fuente (5 y los 21 vehículos de una_fuente) van pendientes${flojas.length ? ' → ' + flojas.map((capa) => capa.id).join(', ') : ''}`);
  // Capítulos por punto: los retos del Thrillbilly Mud Club son del 2; Kenton,
  // conjunto a conjunto (con «Sin spoilers» solo quedan los 15 del capítulo 1 y
  // la pulsera suelta, sin capítulo).
  const thrillbilly = puntos.filter((punto) => punto.capa.id === 'racing-challenges' && punto.nombre.startsWith('Thrillbilly Mud Club ·'));
  check(thrillbilly.length === 6 && thrillbilly.every((punto) => punto.capitulo === 2),`gtavimap: los ${thrillbilly.length} retos del Thrillbilly Mud Club son del capítulo 2`);
  const sinSpoilers = (punto) => (punto.capitulo ?? 1) <= 1 && !/[as]/.test(punto.marcas);
  const kenton = puntos.filter((punto) => ['native-kentons-treasures','native-kenton-relics'].includes(punto.capa.id));
  const kentonVisibles = kenton.filter(sinSpoilers);
  const conjuntos67 = ['star-chart','belt-buckle','sundial','ceramic-character','whistle','egg-timer','gold-cup','gold-bar','gold-bracelet','gold-fish','gold-plate'].map((clave) => 'gv-kenton-relic-' + clave);
  const kentonCapas = datos.capas.filter((capa) => capa.id.startsWith('native-kenton'));
  check(kentonVisibles.length === 16 && kentonVisibles.filter((punto) => punto.capitulo == null).map((punto) => punto.id).join() === 'gv-kenton-relic-gold-bracelet-burg-facility-2'
    && conjuntos67.every((id) => kenton.some((punto) => punto.id === id && punto.capitulo === 3))
    && kentonCapas.length === 2 && kentonCapas.every((capa) => capa.capitulo == null && capa.fuentes.includes('GG-submarinos') && !/conjunto 6/i.test(capa.nota ?? ''))
    && datos.fuentes['GG-submarinos']?.[1] === 'https://gta.guide/gta-6/guides/underwater-discoveries',
    `gtavimap: Kenton va por puntos: con «Sin spoilers» quedan ${kentonVisibles.length} (15 del capítulo 1 y la pulsera suelta) y ninguna reliquia de los conjuntos 6 y 7; sus capas citan gta.guide`);
  // Pecios de los conjuntos 3 a 5 (Cinco Torres, Lujuriosa y Santa Sierra): capítulo 2
  // en las dos capas y en sus fichas; cada ficha wreck-* es el pecio de su nombre.
  const pecios = puntos.filter((punto) => ['native-kentons-treasures','native-underwater-discoveries'].includes(punto.capa.id) && /^(Urca de (Cinco Torres|Santa Sierra)|Nuestra Señora Lujuriosa)$/.test(punto.nombre));
  const porNombrePecio = {'wreck-etica':/Ética Laxa$/,'wreck-noche':/de la Noche$/,'wreck-lujuriosa':/Lujuriosa$/,'wreck-santa-sierra':/Santa Sierra$/,'wreck-ocio':/del Ocio$/};
  const peciosEnlazados = Object.entries(porNombrePecio).every(([id,nombre]) => {
    const suyos = puntos.filter((punto) => punto.ficha === id);
    return suyos.length === 2 && suyos.every((punto) => nombre.test(punto.nombre)) && new Set(suyos.map((punto) => punto.capa.id)).size === 2;
  });
  check(pecios.length === 6 && pecios.every((punto) => punto.capitulo === 2) && peciosEnlazados,
    'gtavimap: los pecios de los conjuntos 3 a 5 son del capítulo 2 en las dos capas, y cada ficha de pecio enlaza los dos puntos de su nombre (Kenton y submarinos)');
  // Puntos enlazados: toman el capítulo y el +18 de su ficha (GRX 556 y Quarter Mile ES9).
  const armas = ['gv-weapon-grx-556','gv-weapon-quarter-mile-es9'].map((id) => puntos.find((punto) => punto.id === id));
  check(armas.every((punto) => punto && punto.ficha === punto.id.replace('gv-weapon-','') && punto.capitulo === 2 && punto.marcas.includes('a')),
    'gtavimap: GRX 556 y Quarter Mile ES9 son sus fichas (capítulo 2, +18) y no se pintan dos veces');
  check(!puntos.some((punto) => /(?:^|\s)[&·,;:]\s*$|^\s*[&·,;:]/.test(punto.nombre)),'gtavimap: ningún nombre de punto acaba o empieza con un signo suelto («Campo de tiro Rodgers Ranch &»)');
  // Herencia (revisor-web, 23/12): un punto enlazado lleva escrito en el archivo
  // el capítulo de su ficha (aunque el suyo fuera «por confirmar»), su +18 y su
  // spoiler, para que se oculte igual aunque catalogo.js no llegue.
  const todasFichasPorId = new Map([...fijas,...catalogo.fichasCatalogo.map(datosAtlas.ficha),...gemini].map((entry) => [entry.id,entry]));
  const sinHeredar = enlazados.filter((punto) => {
    const entry = todasFichasPorId.get(punto.ficha);
    return !entry || (entry.capitulo != null && !(punto.capitulo >= entry.capitulo)) || (entry.adulto && !punto.marcas.includes('a')) || (entry.spoiler && !punto.marcas.includes('s'));
  }).map((punto) => punto.id);
  check(!sinHeredar.length,`gtavimap: los ${enlazados.length} puntos enlazados heredan en el archivo el capítulo, el +18 y el spoiler de su ficha${sinHeredar.length ? ' → ' + sinHeredar.slice(0,8).join(', ') : ''}`);
  // Capas pendientes: la lista de fuentes dice lo mismo que la etiqueta («1 fuente»).
  // Los 21 vehículos de una_fuente: GTAVIMap cuenta; el catálogo, referencia general.
  const pendientesDos = datos.capas.filter((capa) => capa.pendiente && capa.fuentes.length !== 1).map((capa) => capa.id);
  const unaFuenteVehiculos = datos.capas.filter((capa) => capa.grupo === 'vehiculos' && capa.pendiente);
  check(!pendientesDos.length && unaFuenteVehiculos.length === 21 && unaFuenteVehiculos.every((capa) => capa.fuentes.join() === 'G' && capa.referencias?.join() === 'C' && capa.estado === 'pendiente')
    && datos.capas.filter((capa) => capa.referencias).every((capa) => capa.pendiente),
    `gtavimap: las capas pendientes listan 1 fuente; los ${unaFuenteVehiculos.length} vehículos de una fuente citan GTAVIMap y el catálogo como «referencia general»${pendientesDos.length ? ' → ' + pendientesDos.join(', ') : ''}`);
  // Fugas de spoilers (revisor-web, 23/12): con «Sin spoilers», ningún punto de
  // capa visible a menos de 2 unidades de una ficha oculta que se llame igual
  // (sin el prefijo «Salto BASE:», «Pecio:»…, lo de entre paréntesis ni el «· 2»).
  // Excepción revisada: los retos de «Rascacielos» son otra actividad en el mismo
  // edificio que los saltos BASE (capítulo 3 estimado, sin que la fuente lo ate al
  // sitio ni al equipo: el paracaídas lo dan en la salida); su capítulo es el de su capa.
  const comparable = (texto) => String(texto ?? '').replace(/<[^>]+>/g,'').replace(/\s*·\s*\d+$/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[’'`]/g,"'").toLowerCase().replace(/\(.*?\)/g,'').replace(/^[^:]{2,40}:\s*/,'').replace(/\s+/g,' ').trim();
  const otraActividad = new Set(['gv-skyscraper-01','gv-skyscraper-04']);
  const ocultas = [...todasFichasPorId.values()].filter((entry) => (entry.capitulo ?? 1) > 1 || entry.spoiler);
  const fugas = puntos.filter((punto) => !punto.ficha && sinSpoilers(punto) && !otraActividad.has(punto.id)).flatMap((punto) =>
    ocultas.filter((entry) => Math.hypot(entry.x - punto.x,entry.y - punto.y) < 2 && comparable(entry.title) === comparable(punto.nombre)).map((entry) => `${punto.id}~${entry.id}`));
  const excepciones = [...otraActividad].map((id) => puntos.find((punto) => punto.id === id));
  check(!fugas.length && excepciones.every((punto) => punto && punto.capa.id === 'challenge-skyscrapers'),
    `gtavimap: con «Sin spoilers», ningún punto visible está encima (< 2 unidades) de una ficha oculta que se llame igual${fugas.length ? ' → ' + fugas.join(', ') : ''}`);
  if (clasificacion) {
    // Enlaces a mano (clasificacion.json → enlaces): el punto es esa ficha, no se
    // pinta dos veces, y la ficha pasa a su posición salvo las de no_mover.
    const {officialReferences} = await import('../src/atlas-update.js');
    const finales = new Map([...fijas,...catalogo.fichasCatalogo.map(datosAtlas.ficha),...gemini].map((entry) => [entry.id,entry]));
    const malos = Object.entries(clasificacion.enlaces).filter(([clave,id]) => {
      const punto = puntos.find((otro) => otro.id === idCapa(clave));
      const entry = finales.get(id);
      // Un mismo objeto en dos capas (los pecios) lleva dos claves a menos de 2 unidades.
      return !punto || punto.ficha !== id || !entry || (!noMover.includes(id) && !officialReferences[id] && Math.hypot(entry.x - punto.x,entry.y - punto.y) > 10.5);
    }).map(([clave,id]) => `${clave}→${id}`);
    // Cada furgoneta de Top Fun Drones del Atlas es un punto de GTAVIMap (las
    // que solo trae GTAVIMap se pintan como punto).
    const drones = puntos.filter((punto) => punto.capa.id === 'top-fun-drones');
    const furgonetas = [...finales.values()].filter((entry) => String(entry.title).startsWith('Top Fun Drones'));
    check(!malos.length && furgonetas.length === 11 && furgonetas.every((entry) => drones.filter((punto) => punto.ficha === entry.id).length === 1),
      `gtavimap: los ${Object.keys(clasificacion.enlaces).length} enlaces a mano (Top Fun Drones, circuitos, armas…) se pintan una vez, con la ficha en la posición de GTAVIMap${malos.length ? ' → ' + malos.join(', ') : ''}`);
  }
  if (trabajo) {
    // Reproducible: lo que saldría ahora de trabajo/gtavimap es lo que hay en src/.
    let igual = true;
    try { execFileSync(process.execPath,['scripts/importar-gtavimap.mjs','--comprobar'],{cwd:fileURLToPath(new URL('..',import.meta.url)),stdio:'pipe'}); }
    catch { igual = false; }
    check(igual,'gtavimap: npm run gtavimap:importar con trabajo/gtavimap da exactamente los archivos del repositorio');
    // Cada punto de la fase 1 de GTAVIMap está en el archivo o en una de las dos listas de fuera.
    const fase1 = new Set(['exploration','waink_locations','collectible_cards','stunts','easter_eggs','native_vehicle_unique','challenges','racing','activities','sports']);
    const claves = new Set();
    for (const nombre of readdirSync(new URL('datos/',trabajoGtavimap)).filter((name) => /^native-.*\.json$/.test(name))) {
      for (const capa of JSON.parse(readFileSync(new URL('datos/' + nombre,trabajoGtavimap),'utf8'))) if (fase1.has(capa.group)) capa.markers.forEach((marca) => claves.add(marca.key));
    }
    const sinCuenta = [...claves].filter((clave) => !fuera.includes(clave) && !fueraProtagonistas.includes(clave)).length;
    check(claves.size === 4430 && sinCuenta === puntos.length,`gtavimap: de los ${claves.size} puntos de la fase 1 entran ${puntos.length}; el resto son los ${fuera.length} de fuera y los ${fueraProtagonistas.length} de Lucia o Jason`);
  } else console.log('AVISO sin trabajo/gtavimap: se omite la comparación con los datos crudos de GTAVIMap');

  // Mapa con las capas por defecto (+18 apagado, «Sin spoilers» activado).
  const context = await browser.newContext({viewport:{width:1280,height:800}});
  const page = await context.newPage();
  const done = watch(page,'capas gtavimap');
  await page.goto(base + '/#explorar');
  await page.reload();
  await page.waitForSelector('html[data-catalogo="listo"][data-capas="listo"]',{timeout:15000});
  const credito = page.locator('#data-credit');
  check(await credito.isVisible() && (await credito.textContent()).trim() === 'Datos: GTAVIMap' && await credito.getAttribute('href') === 'https://jeanropke.github.io/GTAVIMap/'
    && await contrast(credito) >= 4.5,'capas gtavimap: «Datos: GTAVIMap» se ve sobre el mapa, enlaza a GTAVIMap y tiene contraste');
  const contar = async (consulta) => {
    await buscarEn(page,consulta);
    return Number((await page.locator('#capas-total').textContent()).replace(/\D/g,''));
  };
  // Puntos que el buscador del mapa encuentra solos (mismo criterio que app.js:
  // nombre, capa, grupo y texto, sin tildes) y que no coinciden con ninguna ficha.
  const normal = (valor) => valor.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  const grupoNombre = Object.fromEntries(datos.grupos.map(([id,nombre]) => [id,nombre]));
  const pajar = new Map(puntos.map((punto) => [punto,normal(`${punto.nombre} ${punto.capa.nombre} ${grupoNombre[punto.capa.grupo]} ${punto.texto ?? ''}`)]));
  const todasFichas = fijas.concat(catalogo.fichasCatalogo.map(datosAtlas.ficha));
  const fichasTexto = todasFichas.map((entry) => normal(`${entry.title} ${entry.region} ${entry.subtype ?? ''} ${entry.body}`));
  const solo = (punto, conFichas = false) => {
    const tokens = normal(punto.nombre).split(/\s+/);
    const iguales = puntos.filter((otro) => tokens.every((token) => pajar.get(otro).includes(token)));
    return iguales.length === 1 && iguales[0] === punto && (conFichas || !fichasTexto.some((ficha) => tokens.every((token) => ficha.includes(token))));
  };
  const adultoSolo = puntos.find((punto) => ['a','ap'].includes(punto.marcas) && (punto.capitulo ?? 1) <= 1 && !punto.ficha && solo(punto));
  const capitulo2 = puntos.find((punto) => punto.capitulo > 1 && !punto.marcas && !punto.ficha && solo(punto));
  const porConfirmar = puntos.find((punto) => punto.capitulo == null && !punto.marcas && !punto.ficha && !punto.capa.apagada && punto.capa.grupo !== 'vehiculos' && solo(punto));
  const enlazado = enlazados.find((punto) => !punto.marcas && solo(punto,true) && todasFichas.some((entry) => entry.id === punto.ficha && entry.title === punto.nombre && !entry.adulto && !entry.spoiler && (entry.capitulo ?? 1) <= 1));
  const porDefecto = {adulto:await contar(adultoSolo.nombre),capitulo:await contar(capitulo2.nombre),confirmar:await contar(porConfirmar.nombre),enlazado:await contar(enlazado.nombre)};
  const fichaEnlazada = Number(await page.locator('#result-total').textContent());
  check(porDefecto.adulto === 0,`capas gtavimap: un punto +18 («${adultoSolo.nombre}») no sale por defecto`);
  check(porDefecto.capitulo === 0,`capas gtavimap: un punto de capítulo ${capitulo2.capitulo} («${capitulo2.nombre}») no sale con «Sin spoilers»`);
  check(porDefecto.enlazado === 0 && fichaEnlazada >= 1,`capas gtavimap: un punto que ya es ficha («${enlazado.nombre}») se pinta una vez, con la ficha del Atlas`);
  check(porDefecto.confirmar === 1,`capas gtavimap: un punto de capítulo por confirmar («${porConfirmar.nombre}») sí sale con «Sin spoilers»`);
  // Un punto de una capa con una sola fuente dice «Pendiente de verificación · 1 fuente».
  const unaFuente = puntos.find((punto) => punto.capa.fuentes.length < 2 && !punto.capa.apagada && sinSpoilers(punto) && !punto.marcas.includes('o') && !punto.ficha && solo(punto));
  check(await contar(unaFuente.nombre) === 1,`capas gtavimap: el punto de 1 fuente «${unaFuente.nombre}» sale por defecto`);
  await page.locator('#markers .map-point.dato:not([hidden])').first().click();
  await page.waitForSelector('#detail:not([hidden])');
  const sello = (await page.locator('#detail .trust-badge').textContent()).trim();
  check(sello === 'Pendiente de verificación · 1 fuente',`capas gtavimap: un punto de una capa con 1 fuente («${unaFuente.nombre}») se ve «${sello}», nunca «Probable»`);
  await page.keyboard.press('Escape');
  // Un vehículo de una_fuente: «1 fuente» en la etiqueta y una sola en la lista
  // (GTAVIMap); el catálogo del Atlas, aparte, como «Referencia general».
  const vehiculo = puntos.find((punto) => punto.capa.referencias && !punto.capa.apagada && sinSpoilers(punto) && !punto.marcas.includes('o') && !punto.ficha && solo(punto));
  check(await contar(vehiculo.nombre) === 1,`capas gtavimap: el vehículo de una fuente «${vehiculo.nombre}» sale por defecto`);
  await page.locator('#markers .map-point.dato:not([hidden])').first().click();
  await page.waitForSelector('#detail:not([hidden])');
  const listas = await page.evaluate(() => ({
    sello:document.querySelector('#detail .trust-badge').textContent.trim(),
    fuentes:[...document.querySelectorAll('#detail .detail-sources:not(.referencias) .source')].map((node) => node.textContent.trim()),
    referencias:[...document.querySelectorAll('#detail .detail-sources.referencias .source')].map((node) => node.textContent.trim()),
    titulo:document.querySelector('#detail .detail-sources.referencias > span')?.textContent.trim()
  }));
  check(listas.sello === 'Pendiente de verificación · 1 fuente' && listas.fuentes.length === 1 && listas.fuentes[0].startsWith('GTAVIMap')
    && listas.titulo === 'Referencia general' && listas.referencias.length === 1 && listas.referencias[0].includes('catálogo del Atlas'),
    `capas gtavimap: un vehículo de una fuente («${vehiculo.nombre}») dice «1 fuente» y lista solo GTAVIMap; el catálogo va como «Referencia general»`);
  await page.keyboard.press('Escape');
  await contar(porConfirmar.nombre);
  await page.locator('#markers .map-point.dato:not([hidden])').first().click();
  await page.waitForSelector('#detail:not([hidden])');
  const ficha = await page.locator('#detail').textContent();
  check(ficha.includes(porConfirmar.nombre) && ficha.includes('Capítulo por confirmar') && ficha.includes('Datos: GTAVIMap') && (porConfirmar.capa.fuentes.length >= 2 ? /Probable · \d fuentes/ : /Pendiente de verificación · 1 fuente/).test(ficha),
    'capas gtavimap: la ficha de un punto dice su capítulo por confirmar, su estado y «Datos: GTAVIMap»');
  await page.locator('#detail [data-action="visit"]').click();
  await page.waitForTimeout(200);
  const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('gta6espa-atlas:progress')).visited);
  check(guardado.includes(porConfirmar.id) && await page.locator('#detail [data-action="visit"]').getAttribute('aria-pressed') === 'true',
    'capas gtavimap: «Marcar como hecho» guarda el punto en el progreso del dispositivo');
  await page.keyboard.press('Escape');
  await buscarEn(page,'');
  await page.locator('#capas-panel > summary').click();
  await page.locator('#capas details.capa-grupo:not([data-grupo="vehiculos"]) > summary').first().click();
  const acciones = await page.locator('#capas details.capa-grupo[open] .capa-acciones .quiet').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
  check(acciones.length === 2 && acciones.every((alto) => alto >= 44),`capas gtavimap: «Mostrar todas» y «Ocultar todas» miden ${acciones.map((alto) => Math.round(alto)).join(' y ')} px de alto (≥ 44)`);
  const apagada = datos.capas.find((capa) => capa.apagada);
  check(!(await page.locator(`#capas [data-capa="${apagada.id}"]`).isChecked()) && await page.locator(`#capas [data-capa="${datos.capas.find((capa) => !capa.apagada && capa.grupo !== 'vehiculos').id}"]`).isChecked(),
    'capas gtavimap: las capas que GTAVIMap trae apagadas empiezan apagadas y las demás encendidas');
  await page.reload();
  await page.waitForSelector('html[data-catalogo="listo"][data-capas="listo"]',{timeout:15000});
  await page.locator('#capas-panel > summary').click();
  const fila = await page.locator(`#capas [data-capa="${porConfirmar.capa.id}"]`).locator('xpath=..').locator('.capa-cuenta').textContent();
  check(/^1 \/ \d+$/.test(fila.trim()),`capas gtavimap: tras recargar, su capa cuenta el punto hecho (${fila.trim()})`);
  await page.screenshot({path:shot('capas-panel.png')});
  done();
  await context.close();

  // Solo Kenton encendido, con «Sin spoilers» y sin +18 (lo de por defecto): se
  // pintan sus 16 puntos visibles y ninguna reliquia de los conjuntos 6 y 7.
  const soloKenton = await browser.newContext({viewport:{width:1280,height:800}});
  await soloKenton.addInitScript(([apagadas,encendidas]) => {
    if (sessionStorage.getItem('preparado')) return;
    sessionStorage.setItem('preparado','1');
    localStorage.setItem('gta6espa-atlas:capas',JSON.stringify({apagadas,encendidas}));
  },[datos.capas.filter((capa) => !capa.apagada).map((capa) => capa.id),kentonCapas.map((capa) => capa.id)]);
  const kentonPage = await soloKenton.newPage();
  const kentonDone = watch(kentonPage,'capas gtavimap (Kenton)');
  await kentonPage.goto(base + '/#explorar');
  await kentonPage.waitForSelector('html[data-catalogo="listo"][data-capas="listo"]',{timeout:15000});
  await kentonPage.waitForTimeout(400);
  const kentonEnMapa = Number(await kentonPage.locator('#capas-total').textContent());
  const kentonFilas = await kentonPage.evaluate((ids) => ids.map((id) => document.querySelector(`#capas [data-capa="${id}"]`).closest('.capa').querySelector('.capa-cuenta').textContent.trim()),kentonCapas.map((capa) => capa.id));
  // Los 3 pecios del capítulo 1 están enlazados con sus fichas: se ven como ficha, no como punto.
  const kentonPuntos = kentonVisibles.filter((punto) => !punto.ficha).length;
  check(kentonPuntos === 13 && kentonEnMapa === kentonPuntos && kentonFilas.join() === '0 / 3,0 / 13',`capas gtavimap: con «Sin spoilers», de Kenton solo se ven los 16 del capítulo 1 y la pulsera (pecios ${kentonFilas[0]}, reliquias ${kentonFilas[1]}; ${kentonEnMapa} como punto y los 3 pecios con su ficha)`);
  kentonDone();
  await soloKenton.close();

  // Sin catalogo.js (abortado): las fichas de la ronda 3 no llegan y sus puntos
  // enlazados se pintan solos, con el capítulo heredado escrito en el archivo.
  // Con «Sin spoilers» no salen; sin ese modo, sí.
  const heredados = ['Downtown Periscope','Colossus','Neptune Rises'].map((nombre) => puntos.find((punto) => punto.nombre === nombre));
  const otrosIguales = heredados.flatMap((punto) => puntos.filter((otro) => otro !== punto && normal(punto.nombre).split(/\s+/).every((token) => pajar.get(otro).includes(token))));
  const sinCatalogo = await browser.newContext({viewport:{width:1280,height:800}});
  await sinCatalogo.route(/\/(catalogo|atlas-ronda3)\.js(\?|$)/,(route) => route.abort());
  const sinCatalogoPage = await sinCatalogo.newPage();
  await sinCatalogoPage.goto(base + '/#explorar');
  await sinCatalogoPage.waitForSelector('html[data-capas="listo"]',{timeout:15000});
  await sinCatalogoPage.waitForTimeout(400);
  const contarSin = async (consulta) => {
    await buscarEn(sinCatalogoPage,consulta);
    return Number((await sinCatalogoPage.locator('#capas-total').textContent()).replace(/\D/g,''));
  };
  const conSpoilersOcultos = [];
  for (const punto of heredados) conSpoilersOcultos.push(await contarSin(punto.nombre));
  await sinCatalogoPage.locator('#spoiler').click();
  await sinCatalogoPage.waitForTimeout(300);
  const sinModo = [];
  for (const punto of heredados) sinModo.push(await contarSin(punto.nombre));
  const catalogoAusente = await sinCatalogoPage.evaluate(() => document.documentElement.dataset.catalogo !== 'listo');
  check(heredados.every((punto) => punto?.capitulo === 3 && punto.ficha?.startsWith('scan-')) && !otrosIguales.length && catalogoAusente
    && conSpoilersOcultos.every((n) => n === 0) && sinModo.every((n) => n === 1),
    `capas gtavimap: sin catalogo.js, «Downtown Periscope», «Colossus» y «Neptune Rises» (capítulo 3 heredado de su ficha) se ocultan con «Sin spoilers» (${conSpoilersOcultos.join('/')}) y salen sin él (${sinModo.join('/')})`);
  await sinCatalogo.close();

  // Todo a la vista: spoilers, +18, ocultos y todas las capas. Los contadores
  // de cada capa son los del archivo, y el mapa sigue fluido.
  const todo = await browser.newContext({viewport:{width:1280,height:800}});
  await todo.addInitScript((apagadas) => {
    if (sessionStorage.getItem('preparado')) return;
    sessionStorage.setItem('preparado','1');
    localStorage.setItem('gta6espa-atlas:hideSpoilers','false');
    localStorage.setItem('gta6espa-atlas:adult','true');
    localStorage.setItem('gta6espa-atlas:adultConfirmed','true');
    localStorage.setItem('gta6espa-atlas:capasOcultos','true');
    localStorage.setItem('gta6espa-atlas:capas',JSON.stringify({apagadas:[],encendidas:apagadas}));
  },datos.capas.filter((capa) => capa.apagada).map((capa) => capa.id));
  const todoPage = await todo.newPage();
  const todoDone = watch(todoPage,'capas gtavimap (todo)');
  await todoPage.goto(base + '/#explorar');
  await todoPage.waitForSelector('html[data-catalogo="listo"][data-capas="listo"]',{timeout:15000});
  await todoPage.waitForTimeout(600);
  const cuentas = await todoPage.evaluate(() => Object.fromEntries([...document.querySelectorAll('#capas [data-capa],#capas [data-capas-grupo]')].map((input) =>
    [input.dataset.capa ?? 'grupo:' + input.dataset.capasGrupo,Number(input.closest('.capa').querySelector('.capa-cuenta').textContent.split('/')[1])])));
  const distintas = datos.capas.filter((capa) => capa.grupo !== 'vehiculos' && cuentas[capa.id] !== capa.total).map((capa) => `${capa.id} ${cuentas[capa.id]}≠${capa.total}`);
  const vehiculos = datos.capas.filter((capa) => capa.grupo === 'vehiculos').reduce((suma,capa) => suma + capa.total,0);
  if (cuentas['grupo:vehiculos'] !== vehiculos) distintas.push(`vehículos ${cuentas['grupo:vehiculos']}≠${vehiculos}`);
  check(!distintas.length,`capas gtavimap: con todo visible, el «hechos / total» de cada capa da los puntos del archivo${distintas.length ? ' → ' + distintas.slice(0,5).join(', ') : ''}`);
  const enMapa = Number(await todoPage.locator('#capas-total').textContent());
  check(enMapa === puntos.length - enlazados.length,`capas gtavimap: con todo encendido se pintan ${enMapa} puntos de capa (todos menos los ${enlazados.length} que ya son fichas)`);
  // Fluidez: zoom con la rueda, arrastre y vuelta, midiendo cada fotograma.
  const caja = await todoPage.locator('#viewport').boundingBox();
  const cx = caja.x + caja.width * .55;
  const cy = caja.y + caja.height * .45;
  await todoPage.evaluate(() => {
    window.fotogramas = [];
    window.marcadoresMax = 0;
    let antes = performance.now();
    const vuelta = (ahora) => {
      window.fotogramas.push(ahora - antes);
      window.marcadoresMax = Math.max(window.marcadoresMax,document.querySelectorAll('#markers .map-point').length);
      antes = ahora;
      if (!window.parar) requestAnimationFrame(vuelta);
    };
    requestAnimationFrame(vuelta);
  });
  await todoPage.mouse.move(cx,cy);
  for (let i = 0; i < 8; i++) {
    await todoPage.mouse.wheel(0,-200);
    await todoPage.waitForTimeout(120);
  }
  await todoPage.waitForTimeout(400);
  await todoPage.mouse.down();
  for (let i = 1; i <= 30; i++) {
    await todoPage.mouse.move(cx - i * 15,cy - i * 6);
    await todoPage.waitForTimeout(16);
  }
  await todoPage.mouse.up();
  await todoPage.waitForTimeout(500);
  for (let i = 0; i < 8; i++) {
    await todoPage.mouse.wheel(0,200);
    await todoPage.waitForTimeout(120);
  }
  await todoPage.waitForTimeout(500);
  const {fotogramas,marcadores} = await todoPage.evaluate(() => {
    window.parar = true;
    return {fotogramas:window.fotogramas.slice(1).sort((a,b) => a - b),marcadores:window.marcadoresMax};
  });
  const p = (q) => fotogramas[Math.min(fotogramas.length - 1,Math.floor(fotogramas.length * q))];
  check(p(.5) <= 20 && p(.95) <= 120 && marcadores <= 400,
    `capas gtavimap: con ${enMapa} puntos de capa y todo encendido el mapa sigue fluido (fotogramas: mediana ${p(.5).toFixed(1)} ms, p95 ${p(.95).toFixed(1)} ms, máx ${fotogramas.at(-1).toFixed(0)} ms; como mucho ${marcadores} marcadores en el DOM)`);
  await todoPage.screenshot({path:shot('capas-todo.png')});
  todoDone();
  await todo.close();
}

// Variante nocturna de mapa.json (opcional): con ella, la vista nocturna usa sus
// teselas sin atenuar; sin ella, se atenúan las de día. Se simula con las
// teselas de día servidas desde otra carpeta.
async function nocheMapa(browser) {
  const indice = mapaIndice;
  // Con la variante nocturna real (npm run mapa:juego) se prueba esa; sin ella
  // (el póster), se simula con las teselas de día servidas desde otra carpeta.
  const real = Boolean(indice.noche);
  const noche = real ? indice.noche.base : '/medios/mapa-0a1b2c3d/';
  const context = await browser.newContext({viewport:{width:1280,height:800}});
  if (!real) {
    await context.route('**/medios/mapa.json',(route) => route.fulfill({json:{...indice,noche:{base:noche,niveles:indice.niveles}}}));
    await context.route('**/medios/mapa-0a1b2c3d/**',async (route) => {
      // Al cerrar el contexto quedan peticiones a medias: se ignoran.
      try { await route.fulfill({response:await route.fetch({url:route.request().url().replace(noche,indice.base)})}); } catch {}
    });
  }
  const page = await context.newPage();
  const done = watch(page,'mapa de noche');
  await page.goto(base + '/#explorar');
  await page.waitForSelector('#viewport.official-map');
  const estado = () => page.evaluate(() => {
    const tiles = document.querySelector('.map-tiles');
    const rotulo = document.querySelector('#map-labels .map-label.condado');
    return {noche:tiles.classList.contains('noche'),filtro:getComputedStyle(tiles).filter,src:tiles.querySelector('img').getAttribute('src'),
      mar:getComputedStyle(document.querySelector('#viewport')).backgroundColor,color:getComputedStyle(rotulo).color,sombra:getComputedStyle(rotulo).textShadow};
  });
  await page.waitForFunction(() => document.querySelector('.map-tiles img')?.complete);
  const deNoche = await estado();
  await page.locator('#layer').click();
  await page.waitForFunction(() => !document.querySelector('.map-tiles').classList.contains('noche'));
  await page.waitForFunction(() => document.querySelector('.map-tiles img')?.complete);
  const deDia = await estado();
  if (real) await page.screenshot({path:shot('mapa-juego-clara.png')});
  await page.locator('#layer').click();
  check(deNoche.noche && deNoche.filtro === 'none' && deNoche.src.startsWith(noche) && !deDia.noche && deDia.filtro === 'none' && deDia.src.startsWith(indice.base),
    `mapa de noche: con variante nocturna en mapa.json${real ? '' : ' (simulada)'}, la vista nocturna usa sus teselas sin atenuar (${deNoche.src}) y la clara las de día`);
  if (real) check(deNoche.mar === marNoche && deDia.mar === marDia,`mapa de noche: el mar de fuera del mapa sigue a la variante (${deNoche.mar} de noche, ${deDia.mar} de día)`);
  // Rótulos: claros con sombra oscura de noche y oscuros con halo blanco en la vista clara.
  const luz = (color) => { const [r,g,b] = color.match(/\d+/g).map(Number); return (r * 299 + g * 587 + b * 114) / 255000; };
  check(luz(deNoche.color) > .8 && /rgb\(6, 16, 23\)/.test(deNoche.sombra) && luz(deDia.color) < .25 && /rgb\(255, 255, 255\)/.test(deDia.sombra),
    `mapa de noche: los rótulos se leen en las dos vistas (${deNoche.color} con sombra oscura; ${deDia.color} con halo blanco)`);
  done();
  await context.unrouteAll({behavior:'ignoreErrors'});
  await context.close();
}

// Rótulos propios sobre las teselas (el mapa del juego no trae nombres): los
// nombres del mapa del juego en español, por niveles según el zoom (condados al
// inicio, ciudades y subregiones al acercar, barrios y lugares de cerca), sin
// pisarse entre sí ni quedar bajo los botones, y el botón «Rótulos» los oculta
// y lo recuerda en el dispositivo.
const rotulosVisibles = (page) => page.evaluate(() => {
  const caja = (node) => node.getBoundingClientRect();
  const controls = caja(document.querySelector('.control-stack'));
  const view = caja(document.querySelector('#viewport'));
  const shown = [...document.querySelectorAll('#map-labels .map-label:not(.is-faded)')].map((node) => {
    const {left,right,top,bottom} = caja(node);
    return {texto:node.textContent,nivel:node.classList[1],left,right,top,bottom};
  });
  const overlap = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const pisados = [];
  for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) if (overlap(shown[i],shown[j])) pisados.push(`${shown[i].texto} / ${shown[j].texto}`);
  return {
    textos:shown.map((rotulo) => rotulo.texto),niveles:[...new Set(shown.map((rotulo) => rotulo.nivel))],pisados,
    bajoBotones:shown.filter((rotulo) => overlap(rotulo,controls)).map((rotulo) => rotulo.texto),
    bajoBrujula:shown.filter((rotulo) => overlap(rotulo,caja(document.querySelector('.compass')))).map((rotulo) => rotulo.texto),
    fuera:shown.filter((rotulo) => rotulo.left < view.left || rotulo.right > view.right).map((rotulo) => rotulo.texto),
    visibilidad:getComputedStyle(document.querySelector('#map-labels')).visibility
  };
});
// Acerca con la rueda sobre el sitio de un rótulo (su posición está en
// `translate` aunque esté oculto), como haría un usuario sobre Vice City.
const ruedaSobre = async (page, texto, veces) => {
  for (let i = 0; i < veces; i++) {
    await page.evaluate((texto) => {
      const map = document.querySelector('#viewport');
      const rotulo = [...document.querySelectorAll('#map-labels .map-label')].find((node) => node.textContent === texto);
      const [x,y] = rotulo.style.translate.split(' ').map(parseFloat);
      const box = map.getBoundingClientRect();
      map.dispatchEvent(new WheelEvent('wheel',{deltaY:-320,clientX:box.left + x,clientY:box.top + y,bubbles:true,cancelable:true}));
    },texto);
    await page.waitForTimeout(450);
  }
  await page.waitForTimeout(500);
  return rotulosVisibles(page);
};
// Arrastra el mapa (en pasos que empiezan dentro de la franja libre, para no
// tocar la hoja del panel en el móvil) hasta dejar un rótulo en medio de ella.
async function centrarRotulo(page, texto) {
  const franja = await page.evaluate(() => {
    const mapa = document.querySelector('#viewport').getBoundingClientRect();
    const controles = document.querySelector('.control-stack').getBoundingClientRect();
    return {left:mapa.left,right:Math.min(mapa.right,controles.left),top:document.querySelector('.map-toolbar').getBoundingClientRect().bottom,bottom:document.querySelector('.map-credits').getBoundingClientRect().top};
  });
  const [cx,cy] = [(franja.left + franja.right) / 2,(franja.top + franja.bottom) / 2];
  const limite = (valor, maximo) => Math.max(-maximo,Math.min(maximo,valor));
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const [x,y] = await page.evaluate((texto) => {
      const box = document.querySelector('#viewport').getBoundingClientRect();
      const [x,y] = [...document.querySelectorAll('#map-labels .map-label')].find((node) => node.textContent === texto).style.translate.split(' ').map(parseFloat);
      return [box.left + x,box.top + y];
    },texto);
    if (Math.abs(cx - x) < 8 && Math.abs(cy - y) < 8) break;
    const dx = limite(cx - x,(franja.right - franja.left) / 2 - 20);
    const dy = limite(cy - y,(franja.bottom - franja.top) / 2 - 20);
    await page.mouse.move(cx - dx / 2,cy - dy / 2);
    await page.mouse.down();
    for (let i = 1; i <= 15; i++) {
      await page.mouse.move(cx - dx / 2 + dx * i / 15,cy - dy / 2 + dy * i / 15);
      await page.waitForTimeout(25);
    }
    // Quieto antes de soltar, para que no haya inercia.
    await page.waitForTimeout(250);
    await page.mouse.up();
    await page.waitForTimeout(600);
  }
}
async function rotulosTeselas(browser) {
  for (const [ancho,alto,movil] of [[360,800,true],[1280,800,false]]) {
    const context = await browser.newContext({viewport:{width:ancho,height:alto},...(movil ? {isMobile:true,hasTouch:true,deviceScaleFactor:2} : {})});
    const page = await context.newPage();
    const label = `rótulos ${ancho} px`;
    const done = watch(page,label);
    await page.goto(base + '/#explorar');
    await page.waitForSelector('#viewport.official-map');
    await page.waitForSelector('.map-point:not([hidden])');
    await page.waitForTimeout(800);
    const inicio = await rotulosVisibles(page);
    // Con los nombres del mapa del juego en español (grabación de Pablo, 19/12).
    check(inicio.textos.length >= (movil ? 3 : 5) && inicio.niveles.every((nivel) => nivel === 'condado' || nivel === 'agua') && inicio.textos.includes('CONDADO DE LEONARD') && !inicio.textos.some((texto) => /COUNTY|Ocean|Gulf/.test(texto)) && !inicio.pisados.length && !inicio.bajoBotones.length && !inicio.bajoBrujula.length && !inicio.fuera.length,
      `${label}: al zoom inicial se ven los condados con su nombre del juego en español (${inicio.textos.join(', ')}), sin pisarse ni quedar bajo los botones${inicio.pisados.length ? ' → ' + inicio.pisados.join('; ') : ''}${inicio.bajoBotones.length ? ' → bajo los botones: ' + inicio.bajoBotones.join(', ') : ''}`);
    await page.locator('#zoom-in').evaluate((button) => button.click());
    await page.waitForTimeout(900);
    const cerca = await rotulosVisibles(page);
    check(cerca.niveles.includes('ciudad') && cerca.niveles.includes('zona') && !cerca.niveles.includes('condado') && !cerca.pisados.length && !cerca.bajoBotones.length && !cerca.bajoBrujula.length,
      `${label}: al acercar (160 %) los condados dejan paso a las ciudades y las subregiones (${cerca.textos.join(', ')}), sin pisarse${cerca.pisados.length ? ' → ' + cerca.pisados.join('; ') : ''}`);
    await page.locator('#reset-map').click();
    await page.waitForTimeout(900);
    const muyCerca = await ruedaSobre(page,'CENTRO',2);
    const escala = await page.locator('#scale').textContent();
    check(muyCerca.niveles.includes('lugar') && muyCerca.textos.includes('LITTLE CUBA') && !muyCerca.niveles.includes('zona') && !muyCerca.pisados.length && !muyCerca.bajoBotones.length && !muyCerca.bajoBrujula.length,
      `${label}: de cerca sobre Vice City (${escala.split(' ·')[0]}) aparecen los barrios y lugares y se van las subregiones (${muyCerca.textos.join(', ')}), sin pisarse${muyCerca.pisados.length ? ' → ' + muyCerca.pisados.join('; ') : ''}`);
    await page.locator('#reset-map').click();
    await page.waitForTimeout(900);
    // Prioridad de los lugares (del 250 al 320 %), también en el móvil: los
    // importantes van antes que los cayos y las islas pequeñas; la base aérea,
    // también antes que Southwind. Se arrastra el mapa hasta dejar el rótulo en
    // medio de la franja libre y se acerca con pasos cortos de rueda sobre él.
    for (const [sitio,tapa] of [['BASE AÉREA MILE ZERO','SOUTHWIND'],['MOREAU','MINA DE ORO MACALISTER']]) {
      await centrarRotulo(page,sitio);
      let escala = 0;
      for (let paso = 0; paso < 20 && escala < 250; paso++) {
        await page.evaluate((texto) => {
          const map = document.querySelector('#viewport');
          const [x,y] = [...document.querySelectorAll('#map-labels .map-label')].find((node) => node.textContent === texto).style.translate.split(' ').map(parseFloat);
          const box = map.getBoundingClientRect();
          map.dispatchEvent(new WheelEvent('wheel',{deltaY:-120,clientX:box.left + x,clientY:box.top + y,bubbles:true,cancelable:true}));
        },sitio);
        await page.waitForTimeout(450);
        escala = parseInt(await page.locator('#scale').textContent());
      }
      await page.waitForTimeout(500);
      const vistos = await rotulosVisibles(page);
      check(escala >= 250 && escala <= 320 && vistos.textos.includes(sitio) && !vistos.pisados.length && !vistos.bajoBrujula.length,
        `${label}: al ${escala} % se ve «${sitio}» (${vistos.textos.includes(tapa) ? `también «${tapa}»` : `antes que «${tapa}»`}), sin pisarse ni quedar bajo la brújula`);
      if (sitio === 'BASE AÉREA MILE ZERO') await page.screenshot({path:shot(`rotulos-sur-${ancho}.png`)});
      await page.locator('#reset-map').click();
      await page.waitForTimeout(900);
    }

    // Botón «Rótulos»: 44 px, aria-pressed, oculta y se recuerda al recargar.
    const boton = page.locator('#labels-toggle');
    const caja = await boton.boundingBox();
    const antes = await boton.evaluate((node) => [node.getAttribute('aria-label'),node.getAttribute('aria-pressed'),node.closest('.control-stack') !== null]);
    await boton.click();
    await page.waitForTimeout(300);
    const oculto = await rotulosVisibles(page);
    const guardado = await page.evaluate(() => localStorage.getItem('gta6espa-atlas:rotulos'));
    await page.reload();
    await page.waitForSelector('#viewport.official-map');
    await page.waitForTimeout(800);
    const recargado = [await boton.getAttribute('aria-pressed'),(await rotulosVisibles(page)).visibilidad];
    // Con el teclado (Mayús+Tab desde «Acercar») el foco se ve.
    await page.locator('#zoom-in').focus();
    await page.keyboard.press('Shift+Tab');
    const foco = await boton.evaluate((node) => document.activeElement === node && node.matches(':focus-visible') && getComputedStyle(node).outlineStyle === 'solid');
    await boton.click();
    await page.waitForTimeout(500);
    const vuelta = await rotulosVisibles(page);
    check(antes[0] === 'Rótulos' && antes[1] === 'true' && antes[2] && caja.width >= 44 && caja.height >= 44
      && oculto.visibilidad === 'hidden' && guardado === 'false' && recargado[0] === 'false' && recargado[1] === 'hidden'
      && await boton.getAttribute('aria-pressed') === 'true' && vuelta.visibilidad === 'visible' && vuelta.textos.length > 0 && foco,
      `${label}: el botón «Rótulos» (${Math.round(caja.width)}×${Math.round(caja.height)} px, junto a los controles, con foco visible) oculta los rótulos, lo recuerda al recargar y los vuelve a mostrar`);
    if (movil) await page.screenshot({path:shot('rotulos-360.png')});
    done();
    await context.close();
  }
}

// Póster de reserva (mapa.json con «Mapa: Rockstar Games»): ya trae sus
// nombres, así que el Atlas no pone rótulos propios ni el botón «Rótulos».
async function rotulosPoster(browser) {
  const context = await browser.newContext({viewport:{width:1280,height:800}});
  const {noche,...dia} = mapaIndice;
  await context.route('**/medios/mapa.json',(route) => route.fulfill({json:{...dia,credito:'Mapa: Rockstar Games',fuente:'https://www.rockstargames.com/VI/media/artwork-wallpapers'}}));
  const page = await context.newPage();
  const done = watch(page,'rótulos con el póster');
  await page.goto(base + '/#explorar');
  await page.waitForSelector('#viewport.official-map');
  await page.waitForTimeout(600);
  const estado = await page.evaluate(() => [document.querySelector('#viewport').classList.contains('mapa-juego'),document.querySelector('#map-labels').childElementCount,
    document.querySelector('#labels-toggle').hidden,document.querySelector('#map-credit').textContent.trim()]);
  check(!estado[0] && estado[1] === 0 && estado[2] && estado[3] === 'Mapa: Rockstar Games',
    `rótulos con el póster: sin rótulos propios encima de los del póster (${estado[1]}) ni botón «Rótulos», con «Mapa: Rockstar Games»`);
  done();
  await context.close();
}

// «Mi partida»: con cifras de tres dígitos (el Atlas entero marcado), ningún
// contador pisa el nombre de su categoría ni se sale de la tarjeta, tampoco con
// la letra del sistema al 130 %.
async function contadoresPartida(browser) {
  const context = await browser.newContext({viewport:{width:360,height:800}});
  const page = await context.newPage();
  const done = watch(page,'contadores de Mi partida');
  await page.goto(base + '/#mi-partida');
  await page.waitForSelector('#progress-groups .progress-item');
  const mal = [];
  for (const letra of [16,20.8]) for (const ancho of [320,360,390,430,476,761,1280]) {
    await page.setViewportSize({width:ancho,height:800});
    mal.push(...await page.evaluate(({letra,ancho}) => {
      document.documentElement.style.fontSize = `${letra}px`;
      const caja = (nodo) => { const rango = document.createRange(); rango.selectNodeContents(nodo); return rango.getBoundingClientRect(); };
      return [...document.querySelectorAll('#progress-groups .progress-item')].flatMap((item) => {
        const cifra = item.querySelector('strong');
        cifra.textContent = '288 / 288';
        const a = caja(item.querySelector('span:not(.progress-ring)')), b = caja(cifra), tarjeta = item.getBoundingClientRect();
        const pisa = a.right > b.left + .5 && a.left < b.right - .5 && a.bottom > b.top + 1 && a.top < b.bottom - 1;
        return pisa || Math.max(a.right,b.right) > tarjeta.right + .5 ? [`${item.textContent.trim().split(/\s{2,}/)[0]} a ${ancho} px y letra de ${letra}`] : [];
      });
    },{letra,ancho}));
  }
  check(!mal.length,`Mi partida: los contadores no pisan el texto entre 320 y 1280 px, tampoco con la letra grande${mal.length ? ` (${mal.join('; ')})` : ''}`);
  done();
  await context.close();
}

// Móviles pequeños (revisión del 23/12): los botones del mapa no tapan los
// créditos ni la brújula, y «Datos: GTAVIMap» se puede tocar (24 px de alto).
async function pantallasPequenas(browser) {
  for (const [ancho,alto] of [[360,640],[320,568]]) {
    const context = await browser.newContext({viewport:{width:ancho,height:alto},isMobile:true,hasTouch:true,deviceScaleFactor:2});
    const page = await context.newPage();
    const label = `${ancho}×${alto}`;
    const done = watch(page,label);
    await page.goto(base + '/#explorar');
    await page.waitForSelector('html[data-capas="listo"]',{timeout:15000});
    if (withMap) await page.waitForSelector('#viewport.official-map');
    await page.waitForTimeout(800);
    const cajas = await page.evaluate(() => Object.fromEntries(Object.entries({mapa:'#viewport',botones:'.control-stack',barra:'.map-toolbar',brujula:'.compass',creditos:'.map-credits',datos:'#data-credit'})
      .map(([nombre,selector]) => { const caja = document.querySelector(selector).getBoundingClientRect(); return [nombre,{left:caja.left,top:caja.top,right:caja.right,bottom:caja.bottom,width:caja.width,height:caja.height}]; })));
    const pisa = (a,b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const {mapa,botones,barra,brujula,creditos,datos} = cajas;
    check(!pisa(botones,creditos) && !pisa(botones,brujula) && !pisa(botones,barra) && creditos.right <= mapa.right + .5 && creditos.bottom <= mapa.bottom + .5
      && datos.height >= 24 && datos.width >= 24,
      `${label}: los botones del mapa no tapan los créditos, la brújula ni la barra, y «Datos: GTAVIMap» mide ${Math.round(datos.width)}×${Math.round(datos.height)} px`);
    // Condados al zoom inicial con el mapa del juego: salen todos los que caben
    // en la franja libre (entre la barra y los créditos), sin tocarse. A 360 × 640
    // son 4: «CONDADO DE MARIANA» cae bajo la hoja del panel, como antes del 25/12.
    if (ancho === 360 && mapaJuego) {
      const condados = await page.evaluate(() => {
        const mapa = document.querySelector('#viewport').getBoundingClientRect();
        const arriba = document.querySelector('.map-toolbar').getBoundingClientRect().bottom + 4;
        const abajo = document.querySelector('.map-credits').getBoundingClientRect().top - 2;
        return [...document.querySelectorAll('#map-labels .map-label.condado')].map((node) => {
          const y = mapa.top + parseFloat(node.style.translate.split(' ')[1]);
          return {texto:node.textContent,visible:!node.classList.contains('is-faded'),cabe:y - node.offsetHeight / 2 >= arriba && y + node.offsetHeight / 2 <= abajo};
        });
      });
      const caben = condados.filter((condado) => condado.cabe);
      const vistos = condados.filter((condado) => condado.visible).map((condado) => condado.texto);
      check(caben.length >= 4 && caben.every((condado) => condado.visible) && vistos.includes('CONDADO DE LEONARD') && vistos.includes('CONDADO DE KELLY'),
        `${label}: al zoom inicial salen los ${caben.length} condados que caben en la franja libre del mapa (${vistos.join(', ')})${caben.length < condados.length ? `; ${condados.filter((condado) => !condado.cabe).map((condado) => condado.texto).join(', ')} queda bajo la hoja` : ''}`);
      await page.screenshot({path:shot('condados-360x640.png')});
    }
    if (ancho === 320) await page.screenshot({path:shot('mapa-320.png')});
    done();
    await context.close();
  }
}

// La compilación de Cloudflare va primero: las vistas locales dejan dist/ con comunidad.
let cloudflareServer;
if (existsSync(wrangler)) {
  try { cloudflareServer = await serveCloudflare(4179); }
  catch (error) { check(false,'cloudflare: ' + error.message); }
} else console.log('AVISO sin node_modules/wrangler: se omiten las pruebas de Cloudflare (ejecuta `npm install`)');
const servers = [await serve(4176)];
servers.push(await serve(4177,true));
servers.push(await serve(4178,false,true));
const base = 'http://127.0.0.1:4176';
const moderatorBase = 'http://127.0.0.1:4177';
const fallbackBase = 'http://127.0.0.1:4178';
const cloudflareBase = 'http://127.0.0.1:4179';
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
  await gemini(browser);
  await nombresDelMapa(browser);
  await duplicados();
  await enlacesAntiguos(browser);
  await contenido(browser);
  await contenido(browser,{storageRoto:true});
  await capasGtavimap(browser);
  if (withMedia) {
    await photos(browser,false);
    await photos(browser,true);
  } else console.log('AVISO sin dist/medios: se omiten las pruebas de fotos reales (ejecuta `npm run imagenes` y `npm run build`)');
  if (withMedia) await alteredMedia(browser);
  await mapLoading(browser);
  if (withMap) {
    await officialMap(browser);
    await nocheMapa(browser);
    await rotulosTeselas(browser);
    await rotulosPoster(browser);
  }
  else console.log('AVISO sin medios/mapa.json: se omiten las pruebas del mapa oficial (descarga el póster y ejecuta `npm run mapa`)');
  await pantallasPequenas(browser);
  await contadoresPartida(browser);
  await fallback(browser);
  await firstLoad(browser,'/');
  await firstLoad(browser,'/#explorar');
  await community(browser);
  if (cloudflareServer) await cloudflare(browser);
  if (existsSync(wrangler)) dryRun();
} catch (error) {
  check(false,'error inesperado: ' + error.message);
} finally {
  await browser.close();
  servers.forEach((server) => server.kill());
  // wrangler dev arranca workerd en su propio grupo de procesos.
  if (cloudflareServer) try { process.kill(-cloudflareServer.pid); } catch {}
}
console.log(`\n${passed.length} comprobaciones correctas, ${failures.length} fallidas. Capturas en ${out}`);
process.exit(failures.length ? 1 : 0);
