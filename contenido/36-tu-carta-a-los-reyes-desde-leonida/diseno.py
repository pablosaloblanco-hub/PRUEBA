"""36 · Tu carta a los Reyes desde Leonida (suelta, 1 imagen). Sin nombre del personaje.
Pieza de comunidad: sin DLC, GTA Online, novedades ni fechas."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import mini, render, single


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


F1 = foto("People/Raul Bautista/Raul_Bautista_03.jpg")

render([
    (single(F1, "ESPECIAL NAVIDAD",
            'TU CARTA A LOS <span class="ye">REYES</span> DESDE <span class="mag">LEONIDA</span>',
            'Pide <span class="cy">3 cosas</span> para tu partida de GTA 6',
            mini([("car", "UN COCHE", "Para pasear por Vice City"),
                  ("pin", "UN SITIO", "Al que quieras volver"),
                  ("star", "UN PLAN", "Para pasar la tarde")]),
            "COMENTA TU CARTA 👇", size=120),
     salida("36-1.jpg"), 1080, 1350),
])
