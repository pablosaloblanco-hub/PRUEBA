// Comprobación de los flujos principales con Playwright (Chromium).
// Arranca dos vistas locales propias (normal y con moderación simulada),
// recorre la portada, el mapa, las fichas, las rutas, las guías y la comunidad
// en 1440×900 y 390×844, y guarda capturas en CAPTURAS (por defecto, en el
// directorio temporal del sistema). Uso: npm run comprobar
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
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

function serve(port, moderator = false) {
  return new Promise((resolve,reject) => {
    const child = spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{
      cwd:new URL('..',import.meta.url),env:{...process.env,ATLAS_PREVIEW_MODERATOR:moderator ? '1' : ''},stdio:['ignore','pipe','inherit']
    });
    child.stdout.on('data',(data) => { if (String(data).includes('Atlas local')) resolve(child); });
    child.on('exit',(code) => reject(new Error('La vista local terminó con código ' + code)));
  });
}

// Registra errores de consola; el 401 de la comunidad sin sesión es esperado.
function watch(page, label) {
  const errors = [];
  let expected401 = 0;
  page.on('response',(response) => {
    if (response.status() === 401 && new URL(response.url()).pathname.startsWith('/api/community')) expected401++;
  });
  page.on('console',(message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror',(error) => errors.push('pageerror: ' + error.message));
  return () => {
    const unexpected = errors.filter((text) => !/status of 401/.test(text));
    const count401 = errors.length - unexpected.length;
    check(!unexpected.length && count401 <= expected401,`${label}: sin errores de consola salvo el 401 de la sesión de comunidad${unexpected.length ? ' → ' + unexpected.join(' | ') : ''}`);
  };
}

async function story(page, mobile) {
  await page.goto(base + '/');
  await page.waitForSelector('.story-stop',{state:'attached'});
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'home','portada: / abre la portada narrativa');
  const total = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  const points = mobile ? [[.4,'movil-portada.png']] : [[0,'portada-1.png'],[.2,'portada-2.png'],[.4,'portada-3.png'],[.97,'portada-4.png']];
  for (const [fraction,file] of points) {
    await page.evaluate((y) => scrollTo(0,y),Math.round(total * fraction));
    await page.waitForTimeout(800);
    await page.screenshot({path:shot(file)});
  }
  if (!mobile) {
    check(await page.locator('.story-stage.overview').count() === 1,'portada: la vista general muestra las postales clavadas');
    check(await page.evaluate(() => document.querySelector('.story-stop.is-active') === null),'portada: ninguna parada activa en la vista general');
  } else check(await page.locator('.story-stop.is-active').count() === 1,'portada: hay una parada de región activa al bajar');
  const counts = await page.locator('#portada-categories strong').allTextContents();
  check(counts.length === 6 && counts.slice(0,5).every((n) => Number(n) > 0),'portada: «Lo que encontrarás» muestra el recuento real de las categorías');
  check((await page.locator('.cierre-notice').textContent()).includes('Cuenta fan · No oficial'),'portada: el cierre lleva el aviso de cuenta fan');
  await page.evaluate((y) => scrollTo(0,y),Math.round(total * .97));
  await page.waitForTimeout(800);
  await page.locator('#story-pins [data-district="grassrivers"]').click();
  await page.waitForTimeout(500);
  check(await page.evaluate(() => location.hash === '#explorar' && document.querySelector('#region').value === 'Grassrivers'),'portada: una región abre #explorar centrado en ella');
}

async function mapFlow(page, mobile) {
  const label = mobile ? 'móvil' : 'escritorio';
  await page.goto(base + '/#explorar');
  await page.reload();
  await page.waitForSelector('.map-point');
  await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'map' && await page.locator('#viewport').isVisible(),`${label}: /#explorar arranca en el mapa a pantalla completa`);
  check(await page.locator('.map-art .lm-land').count() > 0,`${label}: el mapa dibuja la silueta de Leonida`);
  await page.screenshot({path:shot(mobile ? 'movil-mapa.png' : 'escritorio-mapa.png')});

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
  if (!mobile) await page.screenshot({path:shot('escritorio-ficha.png')});
  await page.reload();
  await page.waitForSelector('.map-point');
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
  check(await page.locator('#explorar').isHidden() && await page.locator('#inicio').isHidden(),`${label}: #guias se muestra como página, sin mapa ni portada`);
}

async function keyboard(page) {
  await page.goto(base + '/');
  await page.reload();
  await page.waitForSelector('.story-stop',{state:'attached'});
  await page.locator('.top-pills .pill-pink').focus();
  await page.keyboard.press('Tab');
  await page.waitForTimeout(600);
  const first = await page.evaluate(() => {
    const node = document.activeElement;
    const box = node.getBoundingClientRect();
    return {inPins:Boolean(node.closest('#story-pins')),inStop:Boolean(node.closest('.story-stop')),
      visible:Number(getComputedStyle(node.closest('#story-pins') ?? node).opacity) > .9 && box.top >= 0 && box.bottom <= innerHeight};
  });
  check(first.inPins && !first.inStop && first.visible,'teclado: tras la cabecera el foco llega a la barra de regiones y se ve');
  let ring;
  for (let i = 0; i < 8 && !ring; i++) {
    await page.keyboard.press('Tab');
    ring = await page.evaluate(() => document.activeElement.classList.contains('ring-item'));
  }
  await page.waitForTimeout(900);
  const shown = await page.evaluate(() => {
    const box = document.activeElement.getBoundingClientRect();
    return document.activeElement.classList.contains('ring-item') && box.top >= 0 && box.bottom <= innerHeight;
  });
  check(ring && shown,'teclado: las tarjetas de «Lo que encontrarás» entran en pantalla al enfocarlas');
  const hiddenStops = await page.evaluate(() => [...document.querySelectorAll('.story-stop:not(.is-active) button')].every((node) => getComputedStyle(node).visibility === 'hidden'));
  check(hiddenStops,'teclado: las paradas ocultas no pueden recibir el foco');
}

async function overflow(browser, viewport, label) {
  const context = await browser.newContext({viewport});
  const page = await context.newPage();
  for (const path of ['/','/#explorar','/#guias']) {
    await page.goto(base + path);
    await page.reload();
    await page.waitForTimeout(500);
    const [scroll,width] = await page.evaluate(() => [document.documentElement.scrollWidth,innerWidth]);
    check(scroll <= width,`${label}: sin desbordamiento horizontal en ${path} (${scroll} ≤ ${width})`);
  }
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

async function reducedMotion(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page = await context.newPage();
  await page.goto(base + '/');
  await page.waitForSelector('.story-stop',{state:'attached'});
  check(await page.locator('#story.is-static').count() === 1 && await page.locator('.story-stop').first().isVisible(),'portada: con movimiento reducido las secciones son estáticas');
  await context.close();
}

const servers = [await serve(4176)];
servers.push(await serve(4177,true));
const base = 'http://127.0.0.1:4176';
const moderatorBase = 'http://127.0.0.1:4177';
const browser = await chromium.launch();
try {
  for (const [mobile,viewport] of [[false,{width:1440,height:900}],[true,{width:390,height:844}]]) {
    const context = await browser.newContext({viewport,...(mobile ? {isMobile:true,hasTouch:true,deviceScaleFactor:2} : {})});
    const page = await context.newPage();
    const done = watch(page,mobile ? 'móvil' : 'escritorio');
    await story(page,mobile);
    if (!mobile) await keyboard(page);
    await mapFlow(page,mobile);
    done();
    await context.close();
  }
  for (const [viewport,label] of [[{width:1440,height:900},'1440×900'],[{width:390,height:844},'390×844'],[{width:360,height:800},'360×800']]) {
    await overflow(browser,viewport,label);
  }
  await reducedMotion(browser);
  await community(browser);
} catch (error) {
  check(false,'error inesperado: ' + error.message);
} finally {
  await browser.close();
  servers.forEach((server) => server.kill());
}
console.log(`\n${passed.length} comprobaciones correctas, ${failures.length} fallidas. Capturas en ${out}`);
process.exit(failures.length ? 1 : 0);
