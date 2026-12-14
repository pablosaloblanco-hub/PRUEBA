# Prepara el mapa oficial de Leonida como teselas WebP para el atlas (npm run mapa).
#
# Fuente: «Leonida Map Poster · Printable» que Rockstar Games publicó el 19/11/2026
# en https://www.rockstargames.com/VI/media/artwork-wallpapers (ZIP con un JPG
# CMYK de 5775 × 7900 px). Se descarga a mano en trabajo/mapa-oficial/ (fuera de
# git) y este script escribe las teselas en web/medios/, que tampoco se sube: el
# repositorio es público y el mapa es de Rockstar.
#
# Encaje: el interior del marco del póster (x 198–5576, y 198–7700) es el mismo
# ráster de 1900 × 2645 con el que se situaron las fichas (atlas-update.js), así
# que ocupa exactamente el worldBox del atlas (x 29–847, y 30–1169).
#
# Uso: python3 -I web/scripts/mapa.py [ruta del JPG]
import hashlib
import io
import json
import os
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageCms

Image.MAX_IMAGE_PIXELS = None

web = Path(__file__).resolve().parent.parent
repo = web.parent
source = Path(sys.argv[1]) if len(sys.argv) > 1 else repo / 'trabajo/mapa-oficial/Leonida_Map_Poster_Printable.jpg'
output = web / 'medios'

expected_size = (5775, 7900)
crop = (198, 198, 5577, 7701)  # interior del marco, sin la línea ni la cuadrícula A–M / 1–9
world = {'left': 29, 'top': 30, 'width': 818, 'height': 1139}
tile = 512
quality = 80
levels = 5  # el último nivel es la resolución completa

if not source.exists():
    sys.exit(f'No encuentro {source}. Descarga Leonida_Map_Poster_Printable.zip de Rockstar y descomprímelo ahí.')

image = Image.open(source)
if image.size != expected_size:
    sys.exit(f'El JPG mide {image.size} y se esperaba {expected_size}: revisa el recorte antes de seguir.')

# El póster viene en CMYK con perfil de impresión: se pasa a sRGB con ese perfil.
profile = image.info.get('icc_profile')
if image.mode == 'CMYK' and profile:
    image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)),
                                      ImageCms.createProfile('sRGB'), outputMode='RGB')
else:
    image = image.convert('RGB')
image = image.crop(crop)

digest = hashlib.sha1()
with source.open('rb') as handle:
    for chunk in iter(lambda: handle.read(1 << 20), b''):
        digest.update(chunk)
digest.update(json.dumps([crop, tile, quality, levels]).encode())
version = 'mapa-' + digest.hexdigest()[:8]


def write_atomic(path, write):
    """Escribe en un temporal de la misma carpeta y lo renombra al final con
    os.replace: nunca queda publicado un archivo a medias."""
    temp = path.with_name(path.name + '.tmp')
    try:
        write(temp)
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


# Borra versiones anteriores del mapa (las fotos de medios/ no se tocan).
for old in output.glob('mapa-*'):
    if old.is_dir() and old.name != version:
        shutil.rmtree(old)
target = output / version
target.mkdir(parents=True, exist_ok=True)
# Temporales de una ejecución interrumpida.
for stale in [*target.rglob('*.tmp'), output / 'mapa.json.tmp']:
    stale.unlink(missing_ok=True)

full_w, full_h = image.size
info = []
total = 0
for z in range(levels):
    factor = 2 ** (levels - 1 - z)
    width, height = -(-full_w // factor), -(-full_h // factor)
    level = image if factor == 1 else image.resize((width, height), Image.LANCZOS)
    cols, rows = -(-width // tile), -(-height // tile)
    folder = target / str(z)
    folder.mkdir(exist_ok=True)
    for row in range(rows):
        for col in range(cols):
            box = (col * tile, row * tile, min(width, (col + 1) * tile), min(height, (row + 1) * tile))
            path = folder / f'{col}-{row}.webp'
            if not path.exists():
                tile_image = level.crop(box)
                write_atomic(path, lambda temp: tile_image.save(temp, 'WEBP', quality=quality, method=6))
            total += path.stat().st_size
    info.append({'z': z, 'ancho': width, 'alto': height, 'columnas': cols, 'filas': rows})

index = json.dumps({
    'version': 1,
    'base': f'/medios/{version}/',
    'tesela': tile,
    'formato': 'webp',
    'mundo': world,
    'niveles': info,
    'credito': 'Mapa: Rockstar Games',
    'fuente': 'https://www.rockstargames.com/VI/media/artwork-wallpapers'
}, ensure_ascii=False, indent=2) + '\n'
write_atomic(output / 'mapa.json', lambda temp: temp.write_text(index, encoding='utf-8'))

count = sum(level['columnas'] * level['filas'] for level in info)
print(f'{count} teselas ({total / 1048576:.1f} MiB) en web/medios/{version}/ y web/medios/mapa.json.')
