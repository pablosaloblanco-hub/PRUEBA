"""37 · 4 escaneos de WAiNK para tu fin de semana (carrusel de 4).
La 2/4 va sin etiqueta de zona (Belpoint y el cartel no son «dentro» de Vice City). Sin Grand Turkey ni «este»."""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    # La plantilla mete la ruta en url() sin comillas: los espacios se codifican con quote().
    return quote(ruta)


F1 = foto("Places/Vice City/Vice_City_01.jpg")
F2 = foto("Places/Vice City/Vice_City_22.jpg")
F3 = foto("Places/Leonida Keys/Leonida_Keys_02.jpg")
F4 = foto("Places/Ambrosia/Ambrosia_01.jpg")
TOTAL = 4
# Leonida_Keys_02 ampliada a la zona central: fuera de cuadro el cartel «Wonder Whale» (vetado, R20novc)
# y el rótulo «The Gr…» del autobús (no se nombra The Grand Turkey); encuadre a la derecha y abajo para dejar
# fuera la cesta del scooter (vaso Marble) y a la señora (revisor 12/12). La plantilla mete pos en
# background-position, así que se añade el tamaño a continuación.
POS3 = "97% 70%;background-size:235% auto"


def NK(t: str) -> str:
    # La plantilla pone los valores en mayúsculas: «WAiNK» se escribe con la i minúscula.
    return f'<span style="text-transform:none">{t.upper().replace("WAINK", "WAiNK")}</span>'


render([
    (cover(F1, "PARA EL FINDE",
           '4 ESCANEOS DE <span class="ye" style="text-transform:none">WAiNK</span> PARA TU <span class="mag">FIN DE SEMANA</span>',
           'Saca el <span class="cy">móvil del juego</span> y ve tachando',
           [("cam", "4 ESCANEOS"), ("trophy", "PARA EL TROFEO"), ("save", "GUÁRDALO")], 1, TOTAL, size=120),
     salida("37-1.jpg"), 1080, 1350),
    (info(F2, "", "TÁCHALOS · 1–3",
          [("pin", "1 · ESCANEA", "DOCK RING", "Primera parada en Vice City: abre WAiNK y apunta", "ye"),
           ("eye", "2 · ESCANEA", "FARO DE BELPOINT", "Segunda parada: el faro de Belpoint", "cy"),
           ("star", "3 · ESCANEA", "CARTEL DE VICE CITY", "A las afueras, en la autopista", "mag")], 2, TOTAL),
     salida("37-2.jpg"), 1080, 1350),
    (info(F3, "LEONIDA KEYS", "TÁCHALOS · 4",
          [("palm", "4 · ESCANEA", "THICC HERBIE", "El dirigible de Maroon Key: escanéalo desde un mirador de Abismo Key", "ye"),
           ("trophy", "SUMA", NK("YOU WAiNKer!"), "Cada escaneo cuenta para el trofeo: 100 de 108", "cy"),
           ("cam", "CÓMO", NK("ABRE WAiNK"), "Es la app del móvil del juego: ábrela y apunta", "mag")], 3, TOTAL,
          pos=POS3),
     salida("37-3.jpg"), 1080, 1350),
    (close(F4, "¿Cuántos llevas de 4?", "Comenta tu número y guarda la lista para el finde 👇",
           [("chat", "COMENTA"), ("save", "GUARDA"), ("send", "COMPARTE")], 4, TOTAL),
     salida("37-4.jpg"), 1080, 1350),
])
