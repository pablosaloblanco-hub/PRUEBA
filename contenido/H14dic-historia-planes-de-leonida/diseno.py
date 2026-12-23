"""Historia H14dic-historia-planes-de-leonida: 1080×1920 con story() de la plantilla oficial.
Arriba queda la foto libre (≈150–600 px) para la pegatina que pone Pablo a mano. Sin nombre de personaje ni de sitio."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import render, story


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


FOTO = foto("Places/Vice City/Vice_City_09.jpg")

render([
    (story(FOTO, "HOY EN EL PERFIL",
           '¿UN DÍA <span class="ye">SIN LÍOS</span>?',
           '6 planes de Leonida con nombre propio',
           ['Gimnasio, zoo y ferri', 'Dos minigolfs', 'Billar en The Rusty Anchor']),
     salida("H-14dic.jpg"), 1080, 1920),
])
