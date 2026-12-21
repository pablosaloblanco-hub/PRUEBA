// Comprobación de los flujos principales con Playwright (Chromium).
// Arranca dos vistas locales propias (normal y con moderación simulada),
// recorre la portada, el mapa, las fichas, las rutas, las guías y la comunidad
// en 1440×900 y 390×844, y guarda capturas en CAPTURAS (por defecto, en el
// directorio temporal del sistema). Con wrangler instalado (`npm install`),
// sirve además la compilación de Cloudflare sin comunidad con `wrangler dev`
// y la recorre a 1280, 768 y 360 px. Uso: npm run comprobar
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

function check(condition, message) {
  (condition ? passed : failures).push(message);
  console.log(`${condition ? 'OK ' : 'ERR'} ${message}`);
}

// Las capturas oficiales solo existen si se ha ejecutado `npm run imagenes`.
const withMedia = existsSync(new URL('../dist/medios/medios.json',import.meta.url));
// El mapa oficial en teselas, si se ha ejecutado `npm run mapa` (web/medios, fuera de git).
const withMap = existsSync(new URL('../medios/mapa.json',import.meta.url));
const mapNotice = 'Mapa: Rockstar Games · Cuenta fan · No oficial';
const ownMapNotice = 'Mapa esquemático de diseño propio · Cuenta fan · No oficial';
const people = ['Real Dimez','DreQuan Priest','Raul Bautista','Boobie Ike','Brian Heder','Cal Hampton'];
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

async function story(page, mobile) {
  await page.goto(base + '/');
  await page.waitForSelector('.story-stop',{state:'attached'});
  check(await page.evaluate(() => document.documentElement.dataset.view) === 'home','portada: / abre la portada narrativa');
  const total = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  const points = mobile ? [[.47,'movil-portada.png']] : [[0,'portada-1.png'],[.1,'portada-2.png'],[.2,'portada-3.png'],[.38,'portada-4.png'],[.97,'portada-5.png']];
  for (const [fraction,file] of points) {
    await page.evaluate((y) => scrollTo(0,y),Math.round(total * fraction));
    await page.waitForTimeout(fraction ? 1100 : 1500);
    await page.screenshot({path:shot(file)});
    if (!mobile && fraction === .38) check(await page.locator('.story-stop.is-active').count() === 1,'portada: hay una parada de región activa al bajar');
  }
  if (!mobile) {
    check(await page.locator('.story-stage.overview').count() === 1,'portada: la vista general muestra las postales clavadas');
    check(await page.evaluate(() => document.querySelector('.story-stop.is-active') === null),'portada: ninguna parada activa en la vista general');
  } else check(await page.locator('.story-stop.is-active').count() === 1,'portada: hay una parada de región activa al bajar');
  const counts = await page.locator('#portada-categories strong').allTextContents();
  const ringLabels = await page.locator('#portada-categories .ring-item span:last-child').allTextContents();
  check(counts.length === 7 && counts.slice(0,6).every((n) => Number(n) > 0) && ringLabels.includes('Secretos y encargos'),'portada: «Lo que encontrarás» muestra el recuento real de las 7 categorías, con «Secretos y encargos»');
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
  if (withMap) {
    // Con el mapa oficial, el póster en teselas sustituye al SVG y al relieve.
    const official = await page.waitForFunction(() => [...document.querySelectorAll('.map-tiles img[data-z="2"]')].filter((img) => img.complete && img.naturalWidth > 0).length === 12,
      null,{timeout:10000}).then(() => true,() => false);
    check(official && await page.locator('#viewport.official-map').count() === 1,`${label}: el mapa dibuja el mapa oficial de Leonida en teselas (fondo z = 2 cargado)`);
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

// Al salir de la portada, el crédito no puede verse por encima de la cabecera.
async function creditLeaving(page, label) {
  const {end,height} = await page.evaluate(() => {
    const story = document.querySelector('#story');
    return {end:story.offsetTop + story.offsetHeight - innerHeight,height:innerHeight};
  });
  const overlaps = [];
  for (let y = end - 30; y < end + height; y += Math.round(height / 18)) {
    await page.evaluate((top) => scrollTo({top,behavior:'instant'}),y);
    await page.waitForTimeout(280);
    const box = await page.evaluate(() => {
      const credit = document.querySelector('#story-credit');
      const rect = credit.getBoundingClientRect();
      return {top:rect.top,bottom:rect.bottom,header:document.querySelector('.top').getBoundingClientRect().bottom,opacity:Number(getComputedStyle(credit).opacity)};
    });
    if (box.bottom > 0 && box.top < box.header && box.opacity > .05) overlaps.push(y);
  }
  check(!overlaps.length,`${label}: al salir de la portada el crédito no se superpone a la cabecera${overlaps.length ? ' → en ' + overlaps.join(', ') : ''}`);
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
  check(await loaded('#story-hero img'),`${label}: la portada carga la foto de Vice City detrás del mapa de papel`);
  const storyCredit = page.locator('#story-credit');
  check(await storyCredit.isVisible() && (await storyCredit.textContent()).includes(notice),`${label}: la portada muestra «${notice}»`);
  const markup = await page.locator('#story-hero img').evaluate((img) => ({srcset:img.getAttribute('srcset'),w:img.getAttribute('width'),h:img.getAttribute('height')}));
  check(/800w/.test(markup.srcset) && /1600w/.test(markup.srcset) && markup.w && markup.h,`${label}: las fotos usan srcset 800/1600 con ancho y alto`);
  if (!mobile) {
    const missing = await page.evaluate(async () => {
      const {destacadas} = await import('/medios.js');
      const ids = new Set((await (await fetch('/medios/medios.json')).json()).imagenes.map((image) => image.id));
      const refs = [destacadas.hero,...Object.values(destacadas.regiones).flatMap((region) => [region.fondo,region.postal]),
        ...Object.values(destacadas.personas),...Object.values(destacadas.guias)].filter(Boolean);
      return refs.filter((id) => !ids.has(id));
    });
    check(!missing.length,`${label}: todas las fotos destacadas existen en medios.json${missing.length ? ' → faltan ' + missing.join(', ') : ''}`);
  }
  await creditLeaving(page,label);
  if (!mobile) {
    const gente = page.locator('#gente');
    await gente.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const names = await page.locator('#gente-track .persona h3').allTextContents();
    check(JSON.stringify(names) === JSON.stringify(people),`${label}: «La gente de Leonida» muestra las 6 personas (${names.join(', ')})`);
    const text = await gente.textContent();
    const sources = await page.locator('#gente img').evaluateAll((imgs) => imgs.map((img) => img.src + ' ' + img.alt).join(' '));
    check(!/lucia|jason/i.test(text + sources),`${label}: la sección de personas no incluye a Lucia ni a Jason`);
    check((text.match(/Personaje presentado por Rockstar Games/g) ?? []).length === 6,`${label}: cada persona lleva solo «Personaje presentado por Rockstar Games»`);
    check(await loaded('#gente-track .persona img'),`${label}: las personas cargan su foto`);
    const credited = await page.locator('#gente .persona-foto.foto').evaluateAll((nodes) => nodes.length > 0 && nodes.every((node) => node.querySelector('.foto-credito')?.textContent === 'Imagen: Rockstar Games'));
    check(credited,`${label}: cada foto de persona lleva «${credit}»`);
    const initials = await page.locator('#gente .persona:has(.persona-sustituto) h3').allTextContents();
    check(JSON.stringify(initials) === JSON.stringify(['Boobie Ike','Brian Heder']),`${label}: sin foto permitida, Boobie Ike y Brian Heder salen con iniciales (${initials.join(', ')})`);
    const personaContrast = await contrast(page.locator('#gente .persona .foto-credito').first());
    check(personaContrast >= 4.5,`${label}: el crédito de las personas se lee (contraste ${personaContrast.toFixed(1)}:1)`);
    await page.evaluate(() => document.querySelector('#gente').scrollIntoView({block:'start',behavior:'instant'}));
    await page.waitForTimeout(500);
    await page.screenshot({path:shot('gente.png')});
    await page.locator('#gente-next').click();
    await page.waitForTimeout(700);
    check(await page.locator('#gente-track').evaluate((node) => node.scrollLeft > 0),`${label}: el carrusel avanza con su botón`);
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
    find('real-dimez-04').ancho = 'grande';
    data.imagenes = data.imagenes.filter((image) => image.id !== 'vice-city-09');
    data.imagenes.push({id:'falsa',tipo:'lugar',region:'Vice City',alt:'x',ancho:1600,alto:900,src:{800:'/medios/../falsa-800.webp',1600:'/medios/falsa-1600.webp'}});
    await route.fulfill({json:data});
  });
  const page = await context.newPage();
  const done = watch(page,'medios no válidos');
  await page.goto(base + '/');
  await page.waitForSelector('#story-hero img');
  await page.waitForTimeout(800);
  const sources = await page.evaluate(() => [...document.querySelectorAll('img')].map((img) => img.getAttribute('src')).filter(Boolean));
  check(sources.every((src) => /^\/medios\/[a-z0-9-]+-(800|1600)\.webp$/.test(src) || !src.includes('medios')) && !sources.some((src) => /example\.com|\.\./.test(src)),'medios no válidos: se descartan rutas ajenas a /medios/ y tamaños que no son números');
  check(/\/medios\/vice-city-\d+-800\.webp$/.test(await page.locator('#story-hero img').getAttribute('src')),'medios no válidos: sin la foto de portada se usa otra de Vice City');
  const dimez = page.locator('#gente .persona').filter({has:page.locator('h3',{hasText:/^Real Dimez$/})});
  check(await dimez.locator('.persona-sustituto').count() === 1,'medios no válidos: sin foto válida, Real Dimez pasa a iniciales');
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
  check(await page.locator('img[src^="/medios/"]').count() === 0,'sin fotos: la portada no pide capturas que no existen');
  check(await page.locator('.story-card .postal svg').count() >= 6 && await page.locator('#story-credit').isHidden(),'sin fotos: la portada usa las postales SVG y no muestra el crédito de imágenes');
  const names = await page.locator('#gente-track .persona h3').allTextContents();
  check(JSON.stringify(names) === JSON.stringify(people) && await page.locator('#gente .persona-sustituto').count() === 6,'sin fotos: las personas se muestran con iniciales');
  check(!/lucia|jason/i.test(await page.locator('#gente').textContent()),'sin fotos: la sección de personas no incluye a Lucia ni a Jason');
  await page.goto(fallbackBase + '/#regiones');
  await page.reload();
  await page.waitForTimeout(500);
  check(await page.locator('#districts .region-scene svg').count() >= 6 && await page.locator('#footer-credit').isHidden(),'sin fotos: las regiones usan escenas SVG propias');
  await page.locator('#districts [data-region-page="vice-city"]').click();
  await page.waitForSelector('#region-page:not([hidden])');
  check(await page.locator('#region-page .empty-state').isVisible() && await page.locator('#region-page .region-stat').count() >= 3,'sin fotos: la página de región muestra recuentos y un estado vacío en la galería');
  await page.goto(fallbackBase + '/#explorar');
  await page.reload();
  await page.waitForSelector('.map-point');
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
  niveles:medidas.map(([ancho,alto],z) => ({z,ancho,alto,columnas:Math.ceil(ancho / tesela),filas:Math.ceil(alto / tesela)}))});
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
  const cases = {
    'índice real':[mapIndex(512,real),true],
    'teselas de 1024 y un nivel de 368':[mapIndex(1024,[[1345,1876],[16384,22814]]),true],
    'nivel de 16384 px con teselas de 128 (22.912)':[mapIndex(128,[[16384,22814]]),false],
    'teselas de 2048':[mapIndex(2048,real),false],
    'teselas de 256 y un nivel de 660':[mapIndex(256,real),false],
    'nivel de 16384 px con teselas de 512 (1440)':[mapIndex(512,[[337,469],[16384,22814]]),false],
    'sin nivel de fondo de ≤ 16 teselas':[mapIndex(512,[[2690,3752],[5379,7503]]),false],
    'columnas que no cuadran con el ancho':[incoherent,false]
  };
  const results = await page.evaluate(async (list) => {
    const {validarMapa} = await import('/mapa-oficial.js');
    return Object.fromEntries(Object.entries(list).map(([name,[data]]) => [name,Boolean(validarMapa(data))]));
  },cases);
  const wrong = Object.entries(cases).filter(([name,[,expected]]) => results[name] !== expected).map(([name]) => name);
  check(!wrong.length,`mapa en carga: mapa.json se valida con teselas de 256 a 1024, ≤ 400 por nivel, un fondo de ≤ 16 y columnas y filas coherentes${wrong.length ? ' → falla: ' + wrong.join(', ') : ''}`);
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
  await page.locator('#search').fill('Vice City');
  await page.locator('#results [data-id="vice-city"]').click();
  await page.waitForSelector('#detail:not([hidden])');
  await page.waitForTimeout(700);
  return page.evaluate(async () => {
    const entry = (await import('/data.js')).entries.find((item) => item.id === 'vice-city');
    const pin = document.querySelector('.map-point[aria-label="Vice City"]');
    const markers = document.querySelector('#markers').getBoundingClientRect();
    const layer = (document.querySelector('.map-tiles') ?? document.querySelector('#world')).getBoundingClientRect();
    return {left:parseFloat(pin.style.left),top:parseFloat(pin.style.top),
      x:markers.left + parseFloat(pin.style.left),y:markers.top + parseFloat(pin.style.top),
      expectedX:layer.left + (entry.x - 29) / 818 * layer.width,expectedY:layer.top + (entry.y - 30) / 1139 * layer.height};
  });
};
const tileState = (page) => page.evaluate(() => {
  const view = document.querySelector('#viewport').getBoundingClientRect();
  const tiles = [...document.querySelectorAll('.map-tiles img')].map((img) => ({z:Number(img.dataset.z),box:img.getBoundingClientRect(),loaded:img.complete && img.naturalWidth > 0}));
  const detail = tiles.filter((tile) => tile.z !== 2);
  const z4 = tiles.filter((tile) => tile.z === 4);
  // Cada tesela de z = 4 toca la vista ampliada en una tesela por cada lado.
  const near = z4.every(({box}) => box.right > view.left - box.width && box.left < view.right + box.width && box.bottom > view.top - box.height && box.top < view.bottom + box.height);
  const visible = z4.filter(({box}) => box.right > view.left && box.left < view.right && box.bottom > view.top && box.top < view.bottom);
  return {fondo:tiles.filter((tile) => tile.z === 2).length,detail:detail.length,z4:z4.length,near,visible:visible.length,visibleLoaded:visible.every((tile) => tile.loaded)};
});

async function officialMap(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'mapa oficial');
  const tileRequests = [];
  page.on('request',(request) => { if (/\/medios\/mapa-[0-9a-f]{8}\//.test(request.url())) tileRequests.push(new URL(request.url()).pathname); });
  await page.goto(base + '/');
  await page.waitForTimeout(1500);
  check(!tileRequests.length,`mapa oficial: la portada no descarga teselas del mapa (${tileRequests.length})`);
  await page.goto(base + '/#explorar');
  await page.reload();
  await page.waitForSelector('#viewport.official-map');
  await page.waitForFunction(() => [...document.querySelectorAll('.map-tiles img[data-z="2"]')].every((img) => img.complete && img.naturalWidth > 0));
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
      sea:getComputedStyle(document.querySelector('#viewport')).backgroundColor
    };
  });
  check(layer.parent === 'world' && layer.first && layer.fondo === '2' && layer.count === 12 && layer.attrs,
    `mapa oficial: la capa de teselas va dentro de #world, bajo marcadores y rutas, con el fondo z = 2 (${layer.count} teselas, alt vacío, sin arrastre)`);
  check(layer.svg && !layer.terrain && layer.labels === 'none','mapa oficial: no se ven el SVG propio, el relieve ni los rótulos de región');
  check(layer.sea === 'rgb(2, 166, 195)',`mapa oficial: fuera del mapa se ve el mar del borde del póster (${layer.sea})`);
  const credit = page.locator('#map-credit');
  const creditBox = await credit.boundingBox();
  const viewBox = await page.locator('#viewport').boundingBox();
  check(await credit.isVisible() && (await credit.textContent()).trim() === 'Mapa: Rockstar Games'
    && Math.abs(creditBox.x + creditBox.width - (viewBox.x + viewBox.width)) < 1 && Math.abs(creditBox.y + creditBox.height - (viewBox.y + viewBox.height)) < 1,
    'mapa oficial: «Mapa: Rockstar Games» se ve en la esquina inferior derecha del mapa');
  check(await contrast(credit) >= 4.5,'mapa oficial: el crédito del mapa tiene contraste suficiente');
  check((await page.locator('.map-meta').textContent()).includes(mapNotice) && !(await page.locator('.map-meta').textContent()).includes('esquemático')
    && (await page.locator('.panel-notice').textContent()).includes('Mapa: Rockstar Games.'),`mapa oficial: el pie del mapa dice «${mapNotice}»`);
  const night = await page.evaluate(() => getComputedStyle(document.querySelector('.map-tiles')).filter);
  await page.locator('#layer').click();
  const day = await page.evaluate(() => getComputedStyle(document.querySelector('.map-tiles')).filter);
  await page.locator('#layer').click();
  check(night.includes('brightness') && day === 'none',`mapa oficial: la vista nocturna atenúa el póster (${night}) y la clara lo deja tal cual`);
  const start = await tileState(page);
  check(start.fondo === 12 && start.detail === 0,`mapa oficial: al 100 % solo está el fondo (${start.fondo} + ${start.detail} de detalle)`);

  const vice = await viceCity(page);
  check(Math.abs(vice.x - vice.expectedX) < 1 && Math.abs(vice.y - vice.expectedY) < 1,
    `mapa oficial: el marcador de Vice City cae en su sitio del póster (${vice.x.toFixed(1)}, ${vice.y.toFixed(1)} frente a ${vice.expectedX.toFixed(1)}, ${vice.expectedY.toFixed(1)})`);
  await page.keyboard.press('Escape');
  for (let i = 0; i < 9 && await page.locator('#zoom-in').isEnabled(); i++) {
    await page.locator('#zoom-in').click();
    await page.waitForTimeout(120);
  }
  const loaded = await page.waitForFunction(() => {
    const view = document.querySelector('#viewport').getBoundingClientRect();
    const tiles = [...document.querySelectorAll('.map-tiles img[data-z="4"]')];
    return tiles.length && tiles.filter((img) => { const box = img.getBoundingClientRect(); return box.right > view.left && box.left < view.right && box.bottom > view.top && box.top < view.bottom; })
      .every((img) => img.complete && img.naturalWidth > 0);
  },null,{timeout:10000}).then(() => true,() => false);
  await page.waitForTimeout(500);
  const deep = await tileState(page);
  check((await page.locator('#scale').textContent()).startsWith('2000 %') && loaded && deep.visible > 0 && deep.visibleLoaded,
    `mapa oficial: al 2000 % carga las teselas de z = 4 de la zona visible (${deep.visible} visibles)`);
  check(deep.z4 <= 40 && deep.detail <= 40 && deep.near && deep.fondo === 12,
    `mapa oficial: en el DOM solo hay teselas de detalle de la vista y su margen (${deep.detail} de 165; máximo 40)`);
  await page.screenshot({path:shot('mapa-oficial-2000.png')});
  await page.locator('#reset-map').click();
  await page.waitForTimeout(800);
  const back = await tileState(page);
  check(back.detail === 0 && back.fondo === 12,`mapa oficial: al volver al 100 % se quitan las teselas de detalle (${back.detail})`);
  const total = new Set(tileRequests).size;
  check(total < 80,`mapa oficial: el recorrido descarga ${total} teselas de 230`);
  await page.screenshot({path:shot('mapa-oficial.png')});
  done();
  await context.close();

  // Las teselas que se quitan antes de terminar de cargar pierden el src (el
  // navegador corta la descarga). Las de detalle se retrasan para que el zoom
  // de ida y vuelta las quite a medias.
  const slow = await browser.newContext({viewport:{width:1440,height:900}});
  await slow.route(/\/medios\/mapa-[0-9a-f]{8}\/[34]\//,async (route) => {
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
        if (node.nodeType !== 1) continue;
        for (const img of node.matches('img') ? [node] : node.querySelectorAll('img')) {
          window.__teselasQuitadas.push({z:img.dataset.z,src:img.hasAttribute('src'),complete:img.complete});
        }
      }
    }).observe(document.querySelector('.map-tiles'),{childList:true,subtree:true});
  });
  for (let i = 0; i < 9 && await slowPage.locator('#zoom-in').isEnabled(); i++) {
    await slowPage.locator('#zoom-in').click();
    await slowPage.waitForTimeout(80);
  }
  await slowPage.waitForTimeout(300);
  await slowPage.locator('#reset-map').click();
  await slowPage.waitForTimeout(600);
  const removed = await slowPage.evaluate(() => window.__teselasQuitadas);
  const cut = removed.filter((tile) => !tile.src).length;
  const halfway = removed.filter((tile) => tile.src && !tile.complete).length;
  check(cut > 0 && !halfway && removed.every((tile) => tile.z !== '2'),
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
  await phonePage.locator('#mobile-filters').click();
  await phonePage.waitForTimeout(400);
  await phonePage.locator('#search').fill('Vice City');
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
      buttons:[...document.querySelectorAll('button,a')].filter((item) => item.offsetParent && overlap(box,item.getBoundingClientRect())).map((item) => item.id || item.textContent.trim())
    };
  });
  check(mobileCredit.visible && mobileCredit.onTop && !mobileCredit.detail && !mobileCredit.buttons.length,
    `mapa oficial 360 px: con una ficha abierta, «Mapa: Rockstar Games» se ve entero y no pisa botones${mobileCredit.detail || !mobileCredit.onTop ? ' → tapado' : ''}${mobileCredit.buttons.length ? ' → ' + mobileCredit.buttons.join(', ') : ''}`);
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
    await page.locator('#search').fill('Hallazgo ficticio con spoilers');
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
async function ampliacion(browser) {
  const {entries, sources, groups} = await import('../src/data.js');
  const {ampliacion: filas, correcciones} = await import('../src/atlas-ampliacion.js');
  const nuevas = new Set(filas.map(([id]) => id));
  const byId = new Map(entries.map((entry) => [entry.id,entry]));
  const fichas = [...nuevas].map((id) => byId.get(id));
  const total = (type) => entries.filter((entry) => entry.type === type).length;
  const {anclasGemini} = await import('../src/atlas-gemini.js');
  const previas = entries.length - Object.keys(anclasGemini).length;
  check(previas === 258 && fichas.length === 85 && byId.has('farm-fix') && new Set(entries.map((entry) => entry.id)).size === entries.length,
    `ampliación: 85 fichas nuevas sin ids repetidos y ninguna antigua borrada (${previas} antes de las de Gemini)`);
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
  await page.waitForSelector('.map-point');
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
  const region = await page.locator('#region-page .region-stat').filter({hasText:'Secretos y encargos'}).textContent();
  const enCayos = entries.filter((entry) => entry.region === 'Leonida Keys' && entry.type === 'secret').length;
  check(region.includes(String(enCayos)),`ampliación: la página de Leonida Keys cuenta sus ${enCayos} secretos`);
  done();
  await context.close();
}

// Fichas del informe de Gemini (21/12): datos, fuentes, posición respecto a su
// ancla, filtros «Sin spoilers» y «+18», y ficha abierta en el mapa.
async function gemini(browser) {
  const {entries, sources, regions} = await import('../src/data.js');
  const {anclasGemini} = await import('../src/atlas-gemini.js');
  const {worldBox} = await import('../src/mapa.js');
  const byId = new Map(entries.map((entry) => [entry.id,entry]));
  const fichas = Object.keys(anclasGemini).map((id) => byId.get(id));
  const cuenta = (type) => fichas.filter((entry) => entry?.type === type).length;
  check(fichas.every(Boolean) && new Set(entries.map((entry) => entry.id)).size === entries.length
    && cuenta('place') === 14 && cuenta('weapon') === 63 && cuenta('vehicle') === 30,
    `gemini: ${fichas.length} fichas nuevas (${cuenta('place')} armerías, ${cuenta('weapon')} armas y ${cuenta('vehicle')} vehículos) sin ids repetidos en todo el atlas`);

  const cuchillo = byId.get('soldiers-knife');
  const unaFuente = fichas.filter((entry) => entry !== cuchillo);
  const mal = unaFuente.filter((entry) => entry.trust !== 'single' || entry.evidence.length
    || entry.source !== (entry.type === 'vehicle' ? 'geminiVehiculos' : 'geminiArmas') || sources[entry.source][1] !== null).map((entry) => entry.id);
  check(!mal.length,`gemini: todas salen «Pendiente de verificación · 1 fuente» con el informe sin enlace (armerías y armas, geminiArmas; vehículos, geminiVehiculos)${mal.length ? ' → ' + mal.join(', ') : ''}`);
  const enlaces = [cuchillo.source,...cuchillo.evidence].map((key) => sources[key]?.[1]);
  check(cuchillo.trust === 'verified' && enlaces.length === 2 && enlaces.every((href) => href?.startsWith('https://'))
    && /orilla oeste de Bobcat Key/.test(cuchillo.body) && /escotilla/.test(cuchillo.body),'gemini: el Soldier’s Combat Knife lleva sus 2 fuentes enlazadas (PowerPyx y Dexerto) y sale «Contrastado»');

  const {left,top,width,height} = worldBox;
  const fuera = fichas.filter((entry) => !(entry.x >= left && entry.x <= left + width && entry.y >= top && entry.y <= top + height)).map((entry) => entry.id);
  check(!fuera.length,`gemini: todas caen dentro del mundo del atlas${fuera.length ? ' → ' + fuera.join(', ') : ''}`);
  const sitio = fichas.filter((entry) => {
    const ancla = byId.get(anclasGemini[entry.id]);
    return !ancla || !entry.approx || !regions.includes(entry.region) || entry.region !== ancla.region || Math.hypot(ancla.x - entry.x,ancla.y - entry.y) > 12;
  }).map((entry) => entry.id);
  check(!sitio.length,`gemini: cada ficha es zona aproximada, está a 12 unidades o menos de su ancla y toma de ella la región${sitio.length ? ' → ' + sitio.join(', ') : ''}`);
  const juntas = fichas.filter((entry) => entries.some((other) => other !== entry && Math.hypot(other.x - entry.x,other.y - entry.y) < 2)).map((entry) => entry.id);
  check(!juntas.length,`gemini: ninguna ficha nueva cae encima de otra (≥ 2 unidades)${juntas.length ? ' → ' + juntas.join(', ') : ''}`);

  const tiendas = fichas.filter((entry) => entry.type === 'place');
  const enlazadas = fichas.filter((entry) => (entry.related ?? []).some((id) => !byId.has(id))
    || (entry.type === 'weapon' && tiendas.some((tienda) => anclasGemini[entry.id] === tienda.id
      && !(entry.related.includes(tienda.id) && tienda.related.includes(entry.id))))).map((entry) => entry.id);
  check(!enlazadas.length && tiendas.every((entry) => entry.subtype === 'Armerías'),`gemini: las armerías son «Lugar · Armerías» y cada arma comprada queda enlazada con su armería en los dos sentidos${enlazadas.length ? ' → ' + enlazadas.join(', ') : ''}`);

  const ocultaSpoiler = (entry) => entry.spoiler || entry.capitulo > 1;
  const historia = fichas.filter((entry) => /misión(?! secundaria)|presidente|vice6map/i.test(entry.body) && !ocultaSpoiler(entry)).map((entry) => entry.id);
  check(!historia.length && ['furry-dw9','cpd-850'].every((id) => byId.get(id).body.includes('Se puede perder')),
    `gemini: solo las fichas ocultas con «Sin spoilers» nombran misiones de la historia, y las que se pueden perder lo dicen${historia.length ? ' → ' + historia.join(', ') : ''}`);

  const conCapitulo = fichas.filter((entry) => entry.chapter !== undefined).map((entry) => entry.id + ' ' + entry.chapter);
  check(JSON.stringify(conCapitulo) === '["raul-1922 5"]','gemini: solo Raul’s 1922 lleva capítulo (5); en las demás no consta y no se muestra');
  const adultas = fichas.filter((entry) => entry.adulto).map((entry) => entry.id);
  const spoilers = fichas.filter(ocultaSpoiler).map((entry) => entry.id);
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const done = watch(page,'gemini');
  const lista = () => page.locator('#results .result').evaluateAll((nodes) => nodes.map((node) => node.dataset.id));
  await page.goto(base + '/#explorar');
  await page.waitForSelector('.map-point');
  const porDefecto = new Set(await lista());
  check(adultas.length === 17 && !adultas.some((id) => porDefecto.has(id)),`gemini: las ${adultas.length} fichas +18 quedan ocultas sin «+18»`);
  check(spoilers.length === 4 && !spoilers.some((id) => porDefecto.has(id))
    && fichas.filter((entry) => !entry.adulto && !ocultaSpoiler(entry)).every((entry) => porDefecto.has(entry.id)),
    `gemini: las ${spoilers.length} de capítulo > 1 o con spoiler quedan ocultas con «Sin spoilers» y las demás se ven`);

  await page.locator('#hide-all').click();
  await page.locator('#categories input[data-type="weapon"]').check();
  const armas = await lista();
  const visiblesArmas = entries.filter((entry) => entry.type === 'weapon' && !entry.adulto && !ocultaSpoiler(entry)).length;
  check(armas.length === visiblesArmas && fichas.filter((entry) => entry.type === 'weapon' && porDefecto.has(entry.id)).every((entry) => armas.includes(entry.id)),
    `gemini: el filtro de armas deja las ${armas.length} visibles, con las nuevas de Gemini`);
  await page.waitForTimeout(600);
  await page.screenshot({path:shot('gemini-armas.png')});

  await page.locator('#show-all').click();
  await page.locator('#search').fill('Mahi Nipper');
  await page.locator('#results [data-id="mahi-nipper"]').click();
  await page.waitForSelector('#detail:not([hidden])');
  const ficha = page.locator('#detail');
  const texto = await ficha.textContent();
  check((await ficha.locator('.trust-badge').textContent()) === 'Pendiente de verificación · 1 fuente' && await ficha.locator('.entry-sources a.source').count() === 0
    && (await ficha.locator('.entry-sources span.source').textContent()).startsWith('Informe de Gemini (21/12/2026)')
    && texto.includes('Arma única · Armas cortas') && !texto.includes('Capítulo') && (await ficha.locator('.related-entries').textContent()).includes('Chuck’s Tackle & Shot'),
    'gemini: la Mahi Nipper .38 sale «Pendiente de verificación · 1 fuente», sin capítulo porque no consta, nombra el informe sin enlace y enlaza su armería');
  await page.waitForTimeout(1200);
  await page.screenshot({path:shot('gemini-ficha.png')});
  await page.locator('#search').fill('Soldier');
  await page.locator('#results [data-id="soldiers-knife"]').click();
  const cuchilloLinks = await ficha.locator('.entry-sources a.source').evaluateAll((nodes) => nodes.map((node) => node.href));
  check((await ficha.locator('.trust-badge').textContent()) === 'Contrastado' && cuchilloLinks.length === 2,'gemini: la ficha del Soldier’s Combat Knife enlaza sus 2 fuentes');

  await page.locator('#search').fill('');
  await page.locator('#spoiler').click();
  const conSpoilers = new Set(await lista());
  await page.locator('#search').fill('EJ’s K17');
  const area = await page.locator('#results [data-id="ejs-k17"] .result-area').textContent();
  await page.locator('#results [data-id="ejs-k17"]').click();
  const badge = await ficha.locator('.content-badge').allTextContents();
  await page.locator('#search').fill('Raul’s 1922');
  const raul = await page.locator('#results [data-id="raul-1922"] .result-area').textContent();
  check(spoilers.every((id) => conSpoilers.has(id)) && area.includes('Contiene spoilers') && JSON.stringify(badge) === '["Contiene spoilers"]'
    && raul.includes('Capítulo 5 · contiene spoilers'),`gemini: sin «Sin spoilers» salen las ${spoilers.length}, y las de capítulo 1 con spoiler llevan «Contiene spoilers»`);
  await page.locator('#search').fill('');
  await page.locator('#adult').click();
  await page.locator('#adult-dialog #adult-confirm').click();
  const todas = new Set(await lista());
  await page.locator('#search').fill('Zodiac Nipper');
  await page.locator('#results [data-id="zodiac-nipper"]').click();
  const adultBadge = await ficha.locator('.content-badge').allTextContents();
  check(fichas.every((entry) => todas.has(entry.id)) && JSON.stringify(adultBadge) === '["+18"]','gemini: con «+18» y sin «Sin spoilers» se ven todas, y las +18 llevan su etiqueta');
  done();
  await context.close();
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
  const {entries} = await import('../src/data.js');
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
  const portada = async () => {
    await page.goto(base + '/');
    await page.waitForSelector('#portada-categories li');
    const total = Number(await page.locator('#portada-total').textContent());
    const secret = Number(await page.locator('#portada-categories [data-portada-type="secret"] strong').textContent());
    await page.goto(base + '/#explorar');
    await page.waitForSelector('.map-point');
    return [total,secret];
  };
  const secretos = entries.filter((entry) => entry.type === 'secret').length;
  // Fichas reales visibles con cada combinación de «Spoilers visibles» y «+18».
  const visibles = (spoilers, adultos) => entries.filter((entry) =>
    (spoilers || (!entry.spoiler && entry.capitulo <= 1)) && (adultos || !entry.adulto)).length;
  const [total0,secret0] = await portada();
  const panel0 = Number(await page.locator('#categories label:has(input[data-type="secret"]) .category-number').textContent());
  check(JSON.stringify(await ids()) === '["prueba-una-fuente"]' && total0 === visibles(false,false) + 1 && secret0 === secretos && panel0 === secretos
    && await page.locator('#spoiler').getAttribute('aria-pressed') === 'true' && await page.locator('#adult').getAttribute('aria-pressed') === 'false',
    `${label}: por defecto no se ven las fichas de capítulo 3 ni las +18, ni cuentan en portada y panel (${total0} fichas)`);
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
    && JSON.stringify(badge) === '["Capítulo 3 · contiene spoilers"]' && panel1 === secretos + 1 && global1.includes(`de ${visibles(true,false) + 2}`),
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
    && JSON.stringify(adultBadge) === '["+18"]' && (await page.locator('#progress-global').textContent()).includes(`1 de ${visibles(true,true) + 3}`),
    `${label}: tras confirmar, «+18» muestra la ficha para adultos con su etiqueta y la suma al progreso`);

  if (storageRoto) {
    check(true,`${label}: los interruptores funcionan aunque el navegador no deje guardar`);
  } else {
    await page.reload();
    await page.waitForSelector('.map-point');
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
      && global2.includes(`0 de ${visibles(false,true) + 2}`) && progreso.includes(`0 / ${secretos}`),
      `contenido: «Más filtros» repite los dos interruptores y «X de Y encontrados» solo cuenta lo visible (${global2.trim().replace(/\s+/g,' ')})`);
    await page.screenshot({path:shot('filtros-contenido.png')});
  }
  done();
  await context.close();
}

// Compilación de Cloudflare sin comunidad: rutas que no son archivos,
// cabeceras, assetlinks y el recorrido sin «Comunidad», «Hallazgos» ni
// «Iniciar sesión» a 1280, 768 y 360 px.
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
  check(statuses.every((status) => status === 404),`cloudflare: no se publican server/, la revisión, las normas ni la configuración (${statuses.join(', ')})`);
  const home = await get('/');
  const header = (name) => home.headers.get(name) ?? '';
  check(home.status === 200 && header('x-content-type-options') === 'nosniff' && header('referrer-policy') === 'strict-origin-when-cross-origin'
    && header('x-robots-tag').includes('noindex') && (await home.text()).includes('<meta name="robots" content="noindex'),
    'cloudflare: la portada lleva nosniff, Referrer-Policy y noindex (meta y cabecera)');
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
    for (const path of ['/','/#explorar','/#guias','/#fuentes','/#mi-partida','/#ayuda','/#comunidad']) {
      await page.goto(cloudflareBase + path);
      await page.reload();
      await page.waitForTimeout(400);
      await page.evaluate(() => document.querySelectorAll('details').forEach((node) => { node.open = true; }));
      const match = (await page.evaluate(() => document.body.innerText)).match(banned);
      if (match) seen.push(`${path}: «${match[0]}»`);
      dead += await page.locator('a[href*="hallazgos"], a[href*="signin-with-chatgpt"], a[href*="revision.html"], a[href*="normas-comunidad"], .top-community, #new-find, #find-dialog, #report-dialog').count();
      const [scroll,inner] = await page.evaluate(() => [document.documentElement.scrollWidth,innerWidth]);
      if (scroll > inner) overflowing.push(`${path} (${scroll} > ${inner})`);
    }
    if (width === 1280) {
      await page.goto(cloudflareBase + '/');
      await page.waitForSelector('#portada-categories li');
      const types = await page.locator('#portada-categories [data-portada-type]').evaluateAll((nodes) => nodes.map((node) => node.dataset.portadaType));
      check(types.length === 6 && !types.includes('community'),`${label}: «Lo que encontrarás» muestra 6 categorías, sin «Hallazgos de la comunidad»`);
    }
    const trigger = page.locator('[data-app-menu]:visible');
    if (await trigger.count()) await trigger.first().click();
    else await page.evaluate(() => document.querySelector('#app-menu').showModal());
    const menu = (await page.locator('#app-menu .app-menu-links a').allTextContents()).map((text) => text.trim());
    check(menu.includes('Redes sociales') && !menu.some((text) => banned.test(text)),`${label}: el menú «Más» enlaza «Redes sociales» y no «Hallazgos» ni «Comunidad» (${menu.join(', ')})`);
    await page.keyboard.press('Escape');

    await page.goto(cloudflareBase + '/#explorar');
    await page.reload();
    await page.waitForSelector('.map-point');
    if (mobile) {
      await page.locator('#mobile-filters').click();
      await page.waitForTimeout(400);
    }
    await page.locator('#search').fill('Vice Beach');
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

async function reducedMotion(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page = await context.newPage();
  await page.goto(base + '/');
  await page.waitForSelector('.story-stop',{state:'attached'});
  check(await page.locator('#story.is-static').count() === 1 && await page.locator('.story-stop').first().isVisible(),'portada: con movimiento reducido las secciones son estáticas');
  await context.close();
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
  await ampliacion(browser);
  await gemini(browser);
  await contenido(browser);
  await contenido(browser,{storageRoto:true});
  if (withMedia) {
    await photos(browser,false);
    await photos(browser,true);
  } else console.log('AVISO sin dist/medios: se omiten las pruebas de fotos reales (ejecuta `npm run imagenes` y `npm run build`)');
  if (withMedia) await alteredMedia(browser);
  await mapLoading(browser);
  if (withMap) await officialMap(browser);
  else console.log('AVISO sin medios/mapa.json: se omiten las pruebas del mapa oficial (descarga el póster y ejecuta `npm run mapa`)');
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
