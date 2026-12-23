"""Historia H16dic-historia-saltos-en-paracaidas: 1080×1920 con story() de la plantilla oficial.
Arriba queda la foto libre (≈150–600 px) para la pegatina que pone Pablo a mano. Sin nombre de personaje ni de sitio."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import render, story


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


FOTO = foto("Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_04.jpg")

render([
    (story(FOTO, "SOLO EN EL JUEGO",
           '¿TE <span class="ye">TIRAS</span>?',
           '3 sitios de Leonida para saltar en paracaídas',
           ['Sahara Tower', 'Tequesta Tides Hotel &amp; Spa', 'Bluegrass Antenna Mast']),
     salida("H-16dic.jpg"), 1080, 1920),
])
