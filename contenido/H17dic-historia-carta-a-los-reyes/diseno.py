"""Historia H17dic-historia-carta-a-los-reyes: 1080×1920 con story() de la plantilla oficial.
Arriba queda la foto libre (≈150–600 px) para la pegatina que pone Pablo a mano. Sin nombre de personaje ni de sitio."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import render, story


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


FOTO = foto("People/Cal Hampton/Cal_Hampton_03.jpg")

render([
    (story(FOTO, "ESPECIAL NAVIDAD",
           'TU CARTA A LOS <span class="ye">REYES</span>',
           'Pide 3 cosas para tu partida',
           ['Un coche', 'Un sitio de Leonida', 'Un plan para la tarde']),
     salida("H-17dic.jpg"), 1080, 1920),
])
