"""G29a · Guía: cómo empezar la caza del Skunk Ape (el Bigfoot de Leonida). Carrusel de TikTok, 7 × 1080×1350.
Formato M: número de paso grande en la etiqueta de cada foto. Solo Leonida_Keys_03 se rotula con el sitio
(en la foto se lee «The Rusty Anchor»). Nada de la tercera parte (caza).
"""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    return quote(ruta)


F1 = foto("Places/Grassrivers/Grassrivers_05.jpg")                                # manglares y ciudad al fondo
F2 = foto("Places/Port Gellhorn/Port_Gellhorn_06.jpg")                            # atardecer
F3 = foto("Places/Leonida Keys/Leonida_Keys_03.jpg")                              # bar The Rusty Anchor
F4 = foto("Places/Port Gellhorn/Port_Gellhorn_01.jpg")                            # motel de noche
F5 = foto("Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_05.jpg")  # animales en el pantano
F6 = foto("Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_06.jpg")  # kayak
F7 = foto("Places/Grassrivers/Grassrivers_02.jpg")                                # pueblo sobre el agua
TOTAL = 7

render([
    (cover(F1, "GUÍA SECRETA DE GTA 6 🤫",
           '<span class="ye">BIGFOOT</span> EXISTE EN <span class="mag">LEONIDA</span>',
           'Cómo empezar la caza del <span class="cy">Skunk Ape</span> y buscar las efigies',
           [("pin", "RUSTY ANCHOR"), ("chat", "LLAMA A KIRK"), ("clock", "DE NOCHE"), ("eye", "EFIGIES")],
           1, TOTAL, size=150),
     salida("G29a-1.jpg"), 1080, 1350),
    (info(F2, "ANTES DE EMPEZAR", "PASO 0 · REQUISITOS",
          [("pin", "DÓNDE EMPIEZA", "NORTH KEY LENTO", "En el bar Rusty Anchor", "ye"),
           ("clock", "HORA DEL JUEGO", "DE NOCHE", "La cita con Kirk es de noche", "cy"),
           ("chat", "QUÉ NECESITAS", "EL MÓVIL", "Para llamar a Kirk y leer el chat", "mag")], 2, TOTAL),
     salida("G29a-2.jpg"), 1080, 1350),
    (info(F3, "PASOS 1–2", "RUSTY ANCHOR",
          [("pin", "PASO 1", "BAR RUSTY ANCHOR", "Ve al bar Rusty Anchor, en North Key Lento", "ye"),
           ("eye", "PASO 2", "EL CARTEL DE KIRK", "A la derecha según entras: léelo", "cy"),
           ("save", "AL LEERLO", "SE GUARDA SU NÚMERO", "Ya tienes a Kirk en el móvil", "mag")], 3, TOTAL),
     salida("G29a-3.jpg"), 1080, 1350),
    (info(F4, "PASOS 3–4", "LA CITA",
          [("chat", "PASO 3", "LLAMA A KIRK", "Al llamarle, te da una cita", "ye"),
           ("clock", "PASO 4", "VE DE NOCHE", "La cita es de noche", "cy"),
           ("star", "¿ES DE DÍA?", "DUERME EN CASA", "Así adelantas la hora", "mag")], 4, TOTAL),
     salida("G29a-4.jpg"), 1080, 1350),
    (info(F5, "PASOS 5–6", "LAS EFIGIES",
          [("users", "PASO 5", "CHAT DE GRUPO", "Después, Kirk abre un chat de grupo", "ye"),
           ("eye", "PASO 6", "«SEARCH FOR TREE EFFIGIES»", "Busca las efigies en los manglares", "cy"),
           ("trophy", "LO QUE DESBLOQUEAS", "LA BÚSQUEDA", "El encargo de las efigies del Skunk Ape", "mag")],
          5, TOTAL),
     salida("G29a-5.jpg"), 1080, 1350),
    (info(F6, "ERRORES TÍPICOS", "KIRK NO APARECE",
          [("x", "ERROR 1", "IR DE DÍA", "La cita es de noche: duerme en casa y vuelve", "ye"),
           ("alert", "ERROR 2", "SOLO LEER EL CARTEL", "Guarda el número, pero hay que llamar a Kirk", "cy"),
           ("eye", "ERROR 3", "BUSCAR EL CARTEL FUERA", "Está dentro, a la derecha según entras", "mag")],
          6, TOTAL),
     salida("G29a-6.jpg"), 1080, 1350),
    (close(F7, "GUÁRDALO 📌<br>para cuando juegues", "¿Qué secreto quieres ahora? 👇",
           [("save", "GUARDA"), ("chat", "COMENTA"), ("send", "COMPARTE")], 7, TOTAL, size=110),
     salida("G29a-7.jpg"), 1080, 1350),
])
