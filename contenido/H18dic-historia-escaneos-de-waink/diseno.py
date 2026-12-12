"""Historia H18dic-historia-escaneos-de-waink: 1080×1920 con story() de la plantilla oficial.
Arriba queda la foto libre (≈150–600 px) para la pegatina que pone Pablo a mano. Sin nombre de personaje ni de sitio."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import render, story


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


FOTO = foto("People/Raul Bautista/Raul_Bautista_01.jpg")

render([
    (story(FOTO, "PLAN DE FINDE",
           'SACA EL <span class="ye">MÓVIL</span>',
           '4 escaneos de WAiNK para el finde',
           ['Dock Ring y faro de Belpoint', 'Cartel de Vice City, a las afueras', 'Thicc Herbie, desde Abismo Key']),
     salida("H-18dic.jpg"), 1080, 1920),
])
