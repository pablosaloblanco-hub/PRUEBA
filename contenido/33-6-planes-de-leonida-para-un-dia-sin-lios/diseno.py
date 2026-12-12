"""33 · 6 planes de Leonida para un día sin líos (carrusel de 4).
Etiqueta grande = zona de la carpeta de la captura, nunca el sitio; la 3/4 va sin etiqueta
(Frogswater y Buckskin Swamp no son Leonida Keys). Sin «gratis» ni lo que hay dentro."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


F1 = foto("Places/Vice City/Vice_City_10.jpg")
F2 = foto("Places/Vice City/Vice_City_15.jpg")
F3 = foto("Places/Leonida Keys/Leonida_Keys_06.jpg")
F4 = foto("Places/Ambrosia/Ambrosia_04.jpg")
TOTAL = 4

render([
    (cover(F1, "SIN MISIONES",
           '6 PLANES DE <span class="ye">LEONIDA</span> PARA UN DÍA <span class="mag">SIN LÍOS</span>',
           'Sitios con <span class="cy">nombre propio</span> para desconectar',
           [("pin", "6 SITIOS"), ("map", "DÍA LIBRE"), ("save", "GUÁRDALO")], 1, TOTAL, size=120),
     salida("33-1.jpg"), 1080, 1350),
    (info(F2, "VICE CITY", "ELIGE PLAN · 01–03",
          [("bolt", "01 · ENTRENA", "MUSCLE SANDS", "Un gimnasio en Vice City para sudar sin prisas", "ye"),
           ("eye", "02 · VISITA", "WILDLAND ZOO", "El zoo de Vice City, para una mañana tranquila", "cy"),
           ("globe", "03 · CRUZA", "DALTON ISLAND", "Coge el ferri a Dalton Island y cambia de aires", "mag")], 2, TOTAL),
     salida("33-2.jpg"), 1080, 1350),
    (info(F3, "", "ELIGE PLAN · 04–06",
          [("star", "04 · JUEGA", "DINO GOLF CHALLENGE", "Minigolf en Frogswater: a ver quién hace menos golpes", "ye"),
           ("trophy", "05 · PIDE LA REVANCHA", "KING GATOR", "King Gator Adventure Golf, el minigolf de Buckskin Swamp", "cy"),
           ("check", "06 · RELÁJATE", "THE RUSTY ANCHOR", "Una partida de billar en un bar de Leonida Keys", "mag")], 3, TOTAL),
     salida("33-3.jpg"), 1080, 1350),
    (close(F4, "¿Cuál haces primero?", "Comenta el número (01–06) y guarda la lista para cuando llegues&nbsp;👇",
           [("chat", "COMENTA"), ("save", "GUARDA"), ("send", "COMPARTE")], 4, TOTAL),
     salida("33-4.jpg"), 1080, 1350),
])
