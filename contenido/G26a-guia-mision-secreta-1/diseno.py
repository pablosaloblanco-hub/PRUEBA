"""G26a · Guía: cómo llegar a la Vice City original (camisa de Tommy Vercetti). Carrusel de TikTok, 7 × 1080×1350.
Formato M: número de paso grande en la etiqueta de cada foto. Solo capturas de Places, sin armas.
"""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    return quote(ruta)


F1 = foto("Places/Vice City/Vice_City_01.jpg")      # letras de Vice City al atardecer
F2 = foto("Places/Vice City/Vice_City_11.jpg")      # helicóptero sobre la ciudad
F3 = foto("Places/Leonida Keys/Leonida_Keys_01.jpg")
F4 = foto("Places/Ambrosia/Ambrosia_04.jpg")        # torres eléctricas al atardecer
F5 = foto("Places/Vice City/Vice_City_22.jpg")      # gasolinera de neón de noche
F6 = foto("Places/Ambrosia/Ambrosia_02.jpg")        # Ambrosia de noche
F7 = foto("Places/Vice City/Vice_City_08.jpg")      # Vice City de noche
TOTAL = 7

render([
    (cover(F1, "EL SECRETO MÁS ESCONDIDO DE GTA 6 🤫",
           'CÓMO LLEGAR A LA <span class="ye">VICE CITY</span> <span class="mag">ORIGINAL</span>',
           'El portal secreto con la <span class="cy">camisa de Tommy Vercetti</span>, paso a paso',
           [("clock", "19:00–6:00"), ("pin", "KEY LENTO"), ("bolt", "12 SUBESTACIONES"),
            ("trophy", "CAMISA + MOTO")], 1, TOTAL, size=128),
     salida("G26a-1.jpg"), 1080, 1350),
    (info(F2, "ANTES DE EMPEZAR", "PASO 0 · REQUISITOS",
          [("clock", "HORA DEL JUEGO", "DE 19:00 A 6:00", "Se hace de noche en el juego", "ye"),
           ("globe", "TRANSPORTE", "HELICÓPTERO", "Muy recomendable: el viaje rápido reinicia la secuencia", "cy"),
           ("users", "PERSONAJE", "NO LO CAMBIES", "Haz todo con tu personaje, sin cambiar a mitad", "mag")],
          2, TOTAL),
     salida("G26a-2.jpg"), 1080, 1350),
    (info(F3, "PASOS 1–2", "LEONIDA KEYS",
          [("pin", "PASO 1", "TORRE DE BADGER R&amp;D", "Ve a la torre de radio de Badger R&amp;D, en Key Lento", "ye"),
           ("bolt", "PASO 2", "PALANCA + BOTÓN", "Acciona la palanca y el botón de la torre", "cy"),
           ("disc", "SEÑAL", "SONIDO DE VICE CITY", "Suena un sonido clásico de GTA: Vice City: vas bien", "mag")],
          3, TOTAL),
     salida("G26a-3.jpg"), 1080, 1350),
    (info(F4, "PASOS 3–4", "RED LPL",
          [("bolt", "PASO 3", "12 SUBESTACIONES LPL", "Visítalas en un orden concreto", "ye"),
           ("check", "EN CADA UNA", "BOTÓN O PALANCA", "Acciónalo antes de ir a la siguiente", "cy"),
           ("chat", "PASO 4", "LLEGA UN SMS", "Tras la última, te manda a la central LPL de Turtle Head", "mag")],
          4, TOTAL),
     salida("G26a-4.jpg"), 1080, 1350),
    (info(F5, "PASO 5", "VICE CITY · RECOMPENSA",
          [("clock", "PASO 5", "ENTRA DE 19:00 A 6:00", "En la central LPL de Turtle Head", "ye"),
           ("star", "EL PORTAL", "LA VICE CITY ORIGINAL", "Te lleva a una recreación de su discoteca", "cy"),
           ("trophy", "RECOMPENSA", "CAMISA + MOTO", "La camisa de Tommy Vercetti y una moto para siempre", "mag")],
          5, TOTAL),
     salida("G26a-5.jpg"), 1080, 1350),
    (info(F6, "ERRORES TÍPICOS", "SE REINICIA SI…",
          [("alert", "ERROR 1", "MORIR", "Si mueres, la secuencia vuelve a empezar", "ye"),
           ("x", "ERROR 2", "ESTRELLAS O VIAJE RÁPIDO", "Las dos cosas reinician la secuencia", "cy"),
           ("users", "ERROR 3", "CAMBIAR DE PERSONAJE", "También la reinicia: termina con el mismo", "mag")],
          6, TOTAL),
     salida("G26a-6.jpg"), 1080, 1350),
    (close(F7, "GUÁRDALO 📌<br>para cuando juegues", "¿Qué secreto quieres ahora? 👇",
           [("save", "GUARDA"), ("chat", "COMENTA"), ("send", "COMPARTE")], 7, TOTAL, size=110),
     salida("G26a-7.jpg"), 1080, 1350),
])
