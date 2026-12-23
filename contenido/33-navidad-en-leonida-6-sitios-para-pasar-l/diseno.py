"""33 · Navidad en Leonida: 6 sitios para pasar las fiestas (carrusel de 8, 1080×1350).

Hecho aquí con la plantilla oficial porque Pablo lo pidió para esta pieza (22/12): excepción al reparto.
Rótulo de cada foto = zona de la carpeta de la captura, nunca un barrio ni un local.
Cambios sobre el GUION DISEÑO de pieza.yaml:
- Chip de portada «4 ZONAS» → «3 ZONAS»: los 6 planes están en Vice City, Leonida Keys y Mount Kalaga;
  Port Gellhorn solo es la foto del cierre, sin rótulo ni plan.
- Una sola tarjeta por plan con la foto más alta (photo_h=940) en vez de añadir una segunda tarjeta:
  la diapositiva queda llena y no hay que inventar texto.
- Encuadres (pos) para que el motivo quede fuera del rótulo de zona: noria en la portada, tortuga y
  buceadores a la derecha del rótulo, kayak y puente, pista de la discoteca sin la botella del borde izquierdo,
  skyline sin el helicóptero cortado en la esquina.
- Cierre con size=115 (en vez de 130): la pregunta queda en 2 líneas y a más de 80 px de los bordes.
"""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # la plantilla mete la ruta en url() sin comillas: hay que codificar los espacios
    return quote(ruta)


F1 = foto("Places/Vice City/Vice_City_08.jpg")
F2 = foto("Places/Vice City/Vice_City_27.jpg")
F3 = foto("Places/Vice City/Vice_City_13.jpg")
F4 = foto("Places/Vice City/Vice_City_26.jpg")
F5 = foto("Places/Leonida Keys/Leonida_Keys_04.jpg")
F6 = foto("Places/Vice City/Vice_City_15.jpg")
F7 = foto("Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_06.jpg")
F8 = foto("Places/Port Gellhorn/Port_Gellhorn_06.jpg")
TOTAL = 8
FOTO_ALTA = 940  # una tarjeta por plan: más foto y la tarjeta cerca de «DESLIZA PARA SEGUIR» sin tocarlo


def plan(img, zona, n, tarjeta, pos="center"):
    return (info(img, zona, f"PLAN {n - 1} DE 6", [tarjeta], n, TOTAL, pos=pos, photo_h=FOTO_ALTA),
            salida(f"33-{n}.jpg"), 1080, 1350)


render([
    (cover(F1, "ESPECIAL NAVIDAD",
           'NAVIDAD EN <span class="ye">LEONIDA</span>',
           '6 sitios para pasar <span class="mag">las fiestas</span> en GTA 6',
           [("star", "6 PLANES"), ("map", "3 ZONAS"), ("save", "GUÁRDALO")], 1, TOTAL, pos="38% center"),
     salida("33-1.jpg"), 1080, 1350),
    plan(F2, "VICE CITY", 2,
         ("star", "01 · NOCHEBUENA", "CON VISTAS", "Cena con el skyline de Vice City encendido", "ye"),
         pos="60% center"),
    plan(F3, "VICE CITY", 3,
         ("bolt", "02 · NOCHEVIEJA", "EN LA PISTA", "Las uvas, en una discoteca de Vice City", "mag"),
         pos="center"),
    plan(F4, "VICE CITY", 4,
         ("palm", "03 · NAVIDAD", "EN BAÑADOR", "Una piscina de hotel en Vice City: aquí no hace frío", "cy")),
    plan(F5, "LEONIDA KEYS", 5,
         ("eye", "04 · BUCEA", "EN NAVIDAD", "Arrecifes y tortugas en los cayos de Leonida", "ye"),
         pos="45% center"),
    plan(F6, "VICE CITY", 6,
         ("send", "05 · SAL", "EN BARCO", "Un paseo desde el puerto deportivo de Vice City", "mag"),
         pos="62% center"),
    plan(F7, "MOUNT KALAGA", 7,
         ("globe", "06 · BAJA EL TURRÓN", "EN KAYAK", "Remando hacia el puente de hierro de Mount Kalaga", "cy"),
         pos="55% center"),
    (close(F8, "¿Dónde pasarías tú las fiestas?", "Comenta el número de tu plan y guárdalo 👇",
           [("chat", "COMENTA"), ("save", "GUARDA"), ("send", "COMPARTE")], 8, TOTAL, size=115),
     salida("33-8.jpg"), 1080, 1350),
])
