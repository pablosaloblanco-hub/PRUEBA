// Prepara las capturas oficiales de Rockstar para la web (npm run imagenes).
// Lee la lista de capturas permitidas de `python3 -m gta6espa capturas` (ya
// excluye config/capturas_bloqueadas.txt), genera WebP de 1600 y 800 px en
// web/medios/ y escribe web/medios/medios.json. web/medios está en .gitignore:
// el repositorio es público y estas imágenes nunca se suben.
import { execFile } from 'node:child_process';
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { cpus } from 'node:os';

const run = promisify(execFile);
const repo = fileURLToPath(new URL('../../', import.meta.url));
const pack = repo + 'trabajo/capturas/';
const output = fileURLToPath(new URL('../medios/', import.meta.url));
const widths = [1600, 800];
const quality = 78;

// Revisión visual propia (además de la lista negra): no se usan en la web.
export const descartadas = {
  'Places/Port Gellhorn/Port_Gellhorn_02.jpg': 'plantas que parecen marihuana y un bate al hombro',
  'Places/Port Gellhorn/Port_Gellhorn_03.jpg': 'entrega de una bolsa de pastillas (drogas)',
  'Places/Port Gellhorn/Port_Gellhorn_05.jpg': 'pareja en bañador abrazada en una fiesta (sugerente para todos los públicos)',
  'Places/Vice City/Vice_City_02.jpg': 'posado íntimo de pareja en bañador',
  'Places/Vice City/Vice_City_01.jpg': 'rótulo gigante «VICE CITY» que puede confundirse con la marca oficial',
  'People/Real Dimez/Real_Dimez_01.jpg': 'atuendo muy revelador'
};

// Texto alternativo neutro de cada captura (sin trama).
const alt = {
  Brian_Heder_02:'Brian Heder en la barra de un bar de playa por la noche',
  Cal_Hampton_01:'Cal Hampton con un palo de golf en un minigolf',
  Cal_Hampton_03:'Cal Hampton flotando en una piscina sobre un flamenco hinchable',
  DreQuan_Priest_02:'DreQuan Priest en una fiesta junto a una piscina',
  DreQuan_Priest_03:'DreQuan Priest en un club iluminado en violeta',
  DreQuan_Priest_04:'DreQuan Priest en un estudio de grabación',
  Raul_Bautista_01:'Raul Bautista hablando por teléfono',
  Raul_Bautista_03:'Raul Bautista en la cubierta de un barco frente a la ciudad',
  Raul_Bautista_04:'Raul Bautista en una terraza nocturna',
  Real_Dimez_03:'Real Dimez en un coche',
  Real_Dimez_04:'Real Dimez grabando en un estudio',
  Ambrosia_01:'Moteros por una carretera comercial de Ambrosia',
  Ambrosia_02:'Vista nocturna de la zona industrial de Ambrosia',
  Ambrosia_04:'Atardecer sobre los tendidos eléctricos de Ambrosia',
  Ambrosia_06:'Fiesta en el barro en Ambrosia',
  Grassrivers_02:'Casas sobre pilotes y embarcadero en Grassrivers',
  Grassrivers_05:'Manglares de Grassrivers con la silueta de Vice City al fondo',
  Leonida_Keys_01:'Vista aérea de los cayos y su puente con una avioneta',
  Leonida_Keys_02:'Calle de los cayos con una iguana en primer plano',
  Leonida_Keys_03:'Terraza del bar The Rusty Anchor en los cayos',
  Leonida_Keys_04:'Buceadores y una tortuga en un arrecife de los cayos',
  Leonida_Keys_05:'Barcos y motos de agua en una cala de los cayos',
  Leonida_Keys_06:'Iguana sobre una roca frente a un islote',
  Leonida_Keys_07:'Buceador en una cueva submarina con un pez león',
  Mount_Kalaga_National_Park_01:'Motos de cross junto a unos silos en Mount Kalaga',
  Mount_Kalaga_National_Park_02:'Helicóptero sobrevolando las colinas de Mount Kalaga',
  Mount_Kalaga_National_Park_04:'Cañón y carretera del parque nacional Mount Kalaga',
  Mount_Kalaga_National_Park_05:'Fauna junto a un arroyo en el bosque de Mount Kalaga',
  Mount_Kalaga_National_Park_06:'Kayak bajo un puente de hierro en Mount Kalaga',
  Port_Gellhorn_01:'Motel Starlet de noche en Port Gellhorn',
  Port_Gellhorn_05:'Fiesta nocturna junto a una hoguera en Port Gellhorn',
  Port_Gellhorn_06:'Atardecer sobre Port Gellhorn a vista de pájaro',
  Vice_City_03:'Vista aérea de los edificios y las pistas de Vice City',
  Vice_City_04:'Dos vecinos de Vice City posando ante la cámara',
  Vice_City_08:'Noria y luces de Vice City de noche',
  Vice_City_09:'Calle con murales y coches clásicos en Vice City',
  Vice_City_10:'Torres curvas junto al agua en Vice City',
  Vice_City_11:'Rascacielos de Vice City al atardecer',
  Vice_City_13:'Discoteca abarrotada en Vice City',
  Vice_City_15:'Puerto deportivo con el skyline de Vice City',
  Vice_City_19:'Vecino de Vice City con su perro',
  Vice_City_20:'Peluquería y salón de tatuajes en Vice City',
  Vice_City_22:'Gasolinera de neón al anochecer en Vice City',
  Vice_City_26:'Piscina de un hotel de Vice City vista desde arriba',
  Vice_City_27:'Skyline de Vice City de noche'
};

const slug = (name) => name.toLowerCase().replace(/_/g,'-');

async function fresh(target, source) {
  try { return (await stat(target)).mtimeMs >= (await stat(source)).mtimeMs; }
  catch { return false; }
}

async function size(file) {
  const {stdout} = await run('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',file]);
  const [width,height] = stdout.trim().split(',').map(Number);
  return {width,height};
}

const {stdout} = await run('python3',['-m','gta6espa','capturas'],{cwd:repo});
const list = stdout.split('\n').map((line) => line.trim()).filter((line) => /^(Places|People)\/[^/]+\/[^/]+\.(jpe?g|png)$/i.test(line));
if (!list.length) throw new Error('No hay capturas permitidas. Comprueba trabajo/capturas/.');
await mkdir(output,{recursive:true});

const jobs = list.filter((file) => !descartadas[file]);
const images = [];
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const file = jobs[next++];
    const [kind,group,name] = file.split('/');
    const base = name.replace(/\.[^.]+$/,'');
    const id = slug(base);
    const source = pack + file;
    const original = await size(source);
    const src = {};
    for (const width of widths) {
      const target = `${output}${id}-${width}.webp`;
      if (!await fresh(target,source)) {
        await run('ffmpeg',['-v','error','-y','-i',source,'-vf',`scale=${width}:-2:flags=lanczos`,'-c:v','libwebp','-quality',String(quality),'-compression_level','6','-preset','photo',target]);
      }
      src[width] = `/medios/${id}-${width}.webp`;
    }
    images.push({
      id,
      tipo: kind === 'Places' ? 'lugar' : 'persona',
      ...(kind === 'Places' ? {region:group} : {persona:group}),
      alt: alt[base] ?? (kind === 'Places' ? `Captura oficial de ${group}` : `${group}, personaje presentado por Rockstar Games`),
      ancho: widths[0],
      alto: Math.round(original.height * widths[0] / original.width),
      src
    });
  }
}
await Promise.all(Array.from({length:Math.min(4,cpus().length)},worker));
images.sort((a,b) => a.id.localeCompare(b.id));

// Borra lo que ya no está permitido (por ejemplo, una captura descartada después).
const keep = new Set(images.flatMap((image) => Object.values(image.src).map((src) => src.split('/').pop())));
for (const name of await readdir(output)) {
  if (name.endsWith('.webp') && !keep.has(name)) await rm(output + name);
}

await writeFile(output + 'medios.json',JSON.stringify({
  version: 1,
  generado: new Date().toISOString().slice(0,16).replace('T',' '),
  credito: 'Imagen: Rockstar Games',
  aviso: 'Imágenes: Rockstar Games · Cuenta fan · No oficial',
  imagenes: images
},null,2) + '\n');
console.log(`${images.length} imágenes preparadas en web/medios/ (${Object.keys(descartadas).length} descartadas por revisión visual).`);
