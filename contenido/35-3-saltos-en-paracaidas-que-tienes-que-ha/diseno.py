"""35 · 3 saltos en paracaídas que tienes que hacer en Leonida (carrusel de 4).
Etiqueta grande = zona de la carpeta o nada: la 2/4 va sin etiqueta (Bluegrass está en Grassrivers). Ninguna foto se rotula como Sahara Tower ni Tequesta Tides; sin alturas ni recompensas."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


F1 = foto("Places/Vice City/Vice_City_11.jpg")
F2 = foto("Places/Vice City/Vice_City_08.jpg")
F3 = foto("Places/Ambrosia/Ambrosia_02.jpg")
F4 = foto("Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_01.jpg")
TOTAL = 4

render([
    (cover(F1, "PARA VALIENTES",
           '3 SALTOS EN <span class="ye">PARACAÍDAS</span> QUE TIENES QUE HACER',
           '…en <span class="mag">Leonida</span>. Solo en el juego 😅',
           [("pin", "3 SITIOS"), ("map", "2 ZONAS"), ("save", "GUÁRDALO")], 1, TOTAL, size=120),
     salida("35-1.jpg"), 1080, 1350),
    (info(F2, "", "DÓNDE SALTAR · 1–3",
          [("pin", "1 · SUBE", "SAHARA TOWER", "Salto BASE en plena Vice City", "ye"),
           ("star", "2 · ELIGE LADO", "TEQUESTA TIDES", "Hotel & Spa de Vice City con saltos por el sur, el oeste y el norte", "cy"),
           ("globe", "3 · SAL DE LA CIUDAD", "BLUEGRASS", "Bluegrass Antenna Mast: salto BASE en Grassrivers", "mag")], 2, TOTAL),
     salida("35-2.jpg"), 1080, 1350),
    (info(F3, "AMBROSIA", "ANTES DE SALTAR",
          [("save", "GUÁRDALO", "PARA EL FINDE", "Así tienes los nombres a mano cuando vayas a saltar", "ye"),
           ("cam", "GRÁBALO", "BOTÓN CREAR", "En PS5, doble pulsación = guarda los últimos 30 s", "cy"),
           ("alert", "OJO", "SOLO EN EL JUEGO", "En la vida real, ni torres ni hoteles: esto se queda en Leonida", "mag")], 3, TOTAL),
     salida("35-3.jpg"), 1080, 1350),
    (close(F4, "¿Cuál saltas primero?", "Comenta 1, 2 o 3 y etiqueta a quien no se atrevería 👇",
           [("chat", "COMENTA"), ("save", "GUARDA"), ("send", "COMPARTE")], 4, TOTAL),
     salida("35-4.jpg"), 1080, 1350),
])
