"""G28a · Guía: dónde está la pistola secreta del barco espía. Carrusel de TikTok, 6 × 1080×1350.
Formato M: número de paso grande en la etiqueta de cada foto. Ninguna foto con armas ni emoji de pistola.
Ninguna foto se rotula como «Permit Keys» ni como el barco.
"""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    return quote(ruta)


F1 = foto("Places/Vice City/Vice_City_15.jpg")                                    # puerto con barcos
F2 = foto("Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_02.jpg")  # helicóptero
F3 = foto("Places/Leonida Keys/Leonida_Keys_06.jpg")                              # iguana e islote
F4 = foto("Places/Leonida Keys/Leonida_Keys_04.jpg")                              # buceo junto a un pecio
F5 = foto("Places/Leonida Keys/Leonida_Keys_07.jpg")                              # buceo en una cueva
F6 = foto("People/Raul Bautista/Raul_Bautista_03.jpg")                            # en un yate al atardecer
TOTAL = 6

render([
    (cover(F1, "GUÍA SECRETA DE GTA 6 🤫",
           'LA PISTOLA SECRETA DEL <span class="ye">BARCO</span> <span class="mag">ESPÍA</span>',
           'Dónde está y cómo se coge, <span class="cy">paso a paso</span>',
           [("map", "SUDESTE DEL MAPA"), ("pin", "PERMIT KEYS"), ("eye", "BAJO UNA TRAMPILLA")],
           1, TOTAL, size=132),
     salida("G28a-1.jpg"), 1080, 1350),
    (info(F2, "ANTES DE EMPEZAR", "PASO 0 · REQUISITOS",
          [("map", "DÓNDE", "PERMIT KEYS", "Al sudeste del mapa", "ye"),
           ("globe", "CÓMO LLEGAR", "BARCO O HELICÓPTERO", "El barco está en una isla", "cy"),
           ("eye", "QUÉ BUSCAS", "UN BARCO ESPÍA", "Abandonado y varado en la orilla", "mag")], 2, TOTAL),
     salida("G28a-2.jpg"), 1080, 1350),
    (info(F3, "PASOS 1–2", "LEONIDA KEYS",
          [("pin", "PASO 1", "PERMIT KEYS", "Pon rumbo a los Permit Keys, al sudeste del mapa", "ye"),
           ("eye", "PASO 2", "EL BARCO ESPÍA", "Abandonado y varado en la orilla sur de la isla", "cy"),
           ("check", "PISTA", "ORILLA SUR", "Rodea la isla por el sur hasta verlo", "mag")], 3, TOTAL),
     salida("G28a-3.jpg"), 1080, 1350),
    (info(F4, "PASOS 3–4", "RECOMPENSA",
          [("eye", "PASO 3", "LA TRAMPILLA", "Súbete al barco y abre la trampilla del suelo", "ye"),
           ("check", "PASO 4", "CÓGELA", "Ahí está la pistola: recógela", "cy"),
           ("trophy", "RECOMPENSA", "ASSASSIN NIPPER", "La pistola secreta del barco espía", "mag")], 4, TOTAL),
     salida("G28a-4.jpg"), 1080, 1350),
    (info(F5, "ERRORES TÍPICOS", "NO LA ENCUENTRO",
          [("x", "ERROR 1", "IR EN COCHE", "Está en una isla: barco o helicóptero", "ye"),
           ("alert", "ERROR 2", "LA ORILLA EQUIVOCADA", "El barco está en la orilla sur", "cy"),
           ("eye", "ERROR 3", "MIRAR EN CUBIERTA", "Está bajo la trampilla del suelo", "mag")], 5, TOTAL),
     salida("G28a-5.jpg"), 1080, 1350),
    (close(F6, "GUÁRDALO 📌<br>para cuando juegues", "¿Qué secreto quieres ahora? 👇",
           [("save", "GUARDA"), ("chat", "COMENTA"), ("send", "COMPARTE")], 6, TOTAL, size=110),
     salida("G28a-6.jpg"), 1080, 1350),
])
