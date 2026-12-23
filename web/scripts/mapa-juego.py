# Prepara el mapa del juego como teselas WebP para el atlas (npm run mapa:juego).
#
# Fuente: el mapa del juego que publica GTAVIMap («Map imagery: Rockstar Games»),
# sin rótulos, de día y de noche (Pablo, 23/12; sustituye al póster del 14/12).
# Se descargan a mano en trabajo/mapa-juego/ (fuera de git):
#   https://map-tiles.b-cdn.net/assets/gtavi/day_v4.pmtiles
#   https://map-tiles.b-cdn.net/assets/gtavi/night_v4.pmtiles
# Este script escribe las teselas en web/medios/, que tampoco se sube: el
# repositorio es público y el mapa es de Rockstar.
#
# Encaje: el mapa del juego se coloca en el marco del póster oficial (worldBox
# x 29–847, y 30–1169) con un ajuste de costas entre los dos mapas (ECC sobre la
# máscara de tierra, 91 % de coincidencia, 23/12). Así las fichas no se mueven.
# MUNDO_A_Z14 lleva un punto del atlas (x, y) al píxel del mapa del juego en el
# zoom 14 de GTAVIMap, contado desde la esquina de su tesela 127/127 del zoom 8.
# Los zooms 15 y 16 de GTAVIMap son el 14 ampliado, así que se usa el 14.
#
# Uso: python3 -I web/scripts/mapa-juego.py [carpeta con los .pmtiles]
import hashlib
import io
import json
import os
import shutil
import sys
from pathlib import Path

from PIL import Image
from pmtiles.reader import MmapSource, Reader

Image.MAX_IMAGE_PIXELS = None

web = Path(__file__).resolve().parent.parent
repo = web.parent
source = Path(sys.argv[1]) if len(sys.argv) > 1 else repo / 'trabajo/mapa-juego'
output = web / 'medios'

MUNDO_A_Z14 = [[11.63136437003362, 0.005394975921198325, 3092.004169928889],
               [0.0020690036249918576, 11.69077873696325, 1320.0791856141027]]
Z = 14
world = {'left': 29, 'top': 30, 'width': 818, 'height': 1139}
variantes = {'dia': ('day_v4.pmtiles', (0x54, 0x9c, 0xb4)), 'noche': ('night_v4.pmtiles', (0x27, 0x29, 0x62))}
tile = 512
quality = 80

(a, b, c), (d, e, f) = MUNDO_A_Z14
escala = (a * a + d * d) ** .5                       # píxeles de salida por unidad del atlas
ancho, alto = round(world['width'] * escala), round(world['height'] * escala)
levels = 1
while -(-ancho // 2 ** (levels - 1)) > tile:         # hasta que el nivel 0 quepa en una tesela
    levels += 1


def write_atomic(path, write):
    """Escribe en un temporal de la misma carpeta y lo renombra al final con
    os.replace: nunca queda publicado un archivo a medias."""
    temp = path.with_name(path.name + '.tmp')
    try:
        write(temp)
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def montar(archivo, mar):
    """Mosaico del zoom 14 que cubre el marco, ya encajado en la rejilla de salida."""
    esquinas = [(a * x + b * y + c, d * x + e * y + f) for x in (29, 847) for y in (30, 1169)]
    x0 = int(min(p[0] for p in esquinas) // 256) - 1
    y0 = int(min(p[1] for p in esquinas) // 256) - 1
    x1 = int(max(p[0] for p in esquinas) // 256) + 2
    y1 = int(max(p[1] for p in esquinas) // 256) + 2
    origen, lado = 127 * 2 ** (Z - 8), 2 ** (Z - 8)
    mosaico = Image.new('RGB', ((x1 - x0) * 256, (y1 - y0) * 256), mar)
    with archivo.open('rb') as handle:
        lector = Reader(MmapSource(handle))
        cabecera = lector.header()
        if cabecera['max_zoom'] < Z or cabecera['tile_type'].name != 'JPEG':
            sys.exit(f'{archivo.name} no tiene teselas JPEG del zoom {Z}: revisa la versión del mapa.')
        for ty in range(max(0, y0), min(lado, y1)):
            for tx in range(max(0, x0), min(lado, x1)):
                datos = lector.get(Z, origen + tx, origen + ty)
                if datos:
                    mosaico.paste(Image.open(io.BytesIO(datos)).convert('RGB'), ((tx - x0) * 256, (ty - y0) * 256))
    # Píxel de salida (u, v) → atlas (29 + u/escala, 30 + v/escala) → zoom 14 → mosaico.
    datos = (a / escala, b / escala, a * 29 + b * 30 + c - x0 * 256,
             d / escala, e / escala, d * 29 + e * 30 + f - y0 * 256)
    return mosaico.transform((ancho, alto), Image.AFFINE, datos, resample=Image.BICUBIC, fillcolor=mar)


def teselar(imagen, version):
    target = output / version
    target.mkdir(parents=True, exist_ok=True)
    for stale in target.rglob('*.tmp'):
        stale.unlink(missing_ok=True)
    info, total = [], 0
    for z in range(levels):
        factor = 2 ** (levels - 1 - z)
        width, height = -(-ancho // factor), -(-alto // factor)
        level = imagen if factor == 1 else imagen.resize((width, height), Image.LANCZOS)
        cols, rows = -(-width // tile), -(-height // tile)
        folder = target / str(z)
        folder.mkdir(exist_ok=True)
        for row in range(rows):
            for col in range(cols):
                path = folder / f'{col}-{row}.webp'
                if not path.exists():
                    recorte = level.crop((col * tile, row * tile, min(width, (col + 1) * tile), min(height, (row + 1) * tile)))
                    write_atomic(path, lambda temp: recorte.save(temp, 'WEBP', quality=quality, method=6))
                total += path.stat().st_size
        info.append({'z': z, 'ancho': width, 'alto': height, 'columnas': cols, 'filas': rows})
    return info, total


resultado = {}
for nombre, (archivo, mar) in variantes.items():
    ruta = source / archivo
    if not ruta.exists():
        if nombre == 'dia':
            sys.exit(f'No encuentro {ruta}. Descárgalo de https://map-tiles.b-cdn.net/assets/gtavi/{archivo}')
        print(f'Sin {archivo}: la web usará el mapa de día también de noche.')
        continue
    digest = hashlib.sha1()
    with ruta.open('rb') as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b''):
            digest.update(chunk)
    digest.update(json.dumps([MUNDO_A_Z14, Z, tile, quality, levels]).encode())
    version = 'mapa-' + digest.hexdigest()[:8]
    info, total = teselar(montar(ruta, mar), version)
    resultado[nombre] = {'base': f'/medios/{version}/', 'niveles': info, 'total': total, 'version': version}
    print(f'{nombre}: {sum(l["columnas"] * l["filas"] for l in info)} teselas ({total / 1048576:.1f} MiB) en web/medios/{version}/')

# Borra versiones anteriores del mapa (las fotos de medios/ no se tocan).
vigentes = {r['version'] for r in resultado.values()}
for old in output.glob('mapa-*'):
    if old.is_dir() and old.name not in vigentes:
        shutil.rmtree(old)
output.joinpath('mapa.json.tmp').unlink(missing_ok=True)

indice = {
    'version': 1,
    'base': resultado['dia']['base'],
    'tesela': tile,
    'formato': 'webp',
    'mundo': world,
    'niveles': resultado['dia']['niveles'],
    'credito': 'Mapa: Rockstar Games · vía GTAVIMap',
    'fuente': 'https://jeanropke.github.io/GTAVIMap/'
}
if 'noche' in resultado:
    indice['noche'] = {'base': resultado['noche']['base'], 'niveles': resultado['noche']['niveles']}
texto = json.dumps(indice, ensure_ascii=False, indent=2) + '\n'
write_atomic(output / 'mapa.json', lambda temp: temp.write_text(texto, encoding='utf-8'))
print('web/medios/mapa.json actualizado.')
