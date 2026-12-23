"""Historia H15dic-historia-en-que-zona-vivirias: 1080×1920 con story() de la plantilla oficial.
Arriba queda la foto libre (≈150–600 px) para la pegatina que pone Pablo a mano. Sin nombre de personaje ni de sitio."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import render, story


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


FOTO = foto("Places/Vice City/Vice_City_27.jpg")

render([
    (story(FOTO, "PREGUNTA",
           '¿DÓNDE <span class="ye">VIVIRÍAS</span>?',
           'Elige una de las 6 zonas de Leonida',
           ['Vice City o Leonida Keys', 'Grassrivers o Port Gellhorn', 'Ambrosia o Mount Kalaga']),
     salida("H-15dic.jpg"), 1080, 1920),
])
