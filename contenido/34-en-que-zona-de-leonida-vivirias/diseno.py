"""34 · ¿En qué zona de Leonida vivirías? (suelta, 1 imagen). Sin rótulo de zona sobre la foto.
6 zonas en dos filas de mini() separadas 16 px."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import mini, render, single


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


F1 = foto("Places/Leonida Keys/Leonida_Keys_01.jpg")

BLOQUE = (mini([("palm", "VICE CITY", "Ocean Beach y Little Cuba"),
                ("car", "LEONIDA KEYS", "Islas unidas por puentes"),
                ("map", "GRASSRIVERS", "Pantanos y manglares")])
          + '<div style="height:16px"></div>'
          + mini([("pin", "PORT GELLHORN", "La costa olvidada"),
                  ("bolt", "AMBROSIA", "Industria y moteros"),
                  ("globe", "MOUNT KALAGA", "Pesca y rutas 4x4")]))

render([
    (single(F1, "ELIGE SOLO UNA",
            '¿EN QUÉ ZONA DE <span class="ye">LEONIDA</span> <span class="mag">VIVIRÍAS</span>?',
            'Las <span class="cy">6 zonas</span> que ha presentado Rockstar',
            BLOQUE, "COMENTA TU ZONA 👇", size=110),
     salida("34-1.jpg"), 1080, 1350),
])
