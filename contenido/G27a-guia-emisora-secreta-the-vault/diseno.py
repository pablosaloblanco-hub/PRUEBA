"""G27a · Guía: cómo desbloquear la emisora secreta The Vault. Carrusel de TikTok, 7 × 1080×1350.
Formato M: número de paso grande en la etiqueta de cada foto. Ninguna foto se rotula como «The Vault».
Portada: Vice_City_13 (discoteca) descartada tras mirarla a tamaño real (bailarinas en tarima con top
de bikini y espalda en bikini en primer plano); se usa la alternativa del guion, Vice_City_27.
"""
from pathlib import Path
from urllib.parse import quote

from plantilla_gta6 import close, cover, info, render


def salida(nombre: str) -> str:
    return str(Path.cwd() / nombre)


def foto(ruta: str) -> str:
    return quote(ruta)


F1 = foto("Places/Vice City/Vice_City_27.jpg")            # skyline de noche
F2 = foto("Places/Vice City/Vice_City_26.jpg")            # piscina desde el aire
F3 = foto("Places/Vice City/Vice_City_09.jpg")            # calle con murales
F4 = foto("People/DreQuan Priest/DreQuan_Priest_04.jpg")  # estudio de música
F5 = foto("Places/Vice City/Vice_City_03.jpg")            # barrio desde arriba
F6 = foto("People/DreQuan Priest/DreQuan_Priest_03.jpg")  # brazos cruzados en un club
F7 = foto("Places/Vice City/Vice_City_10.jpg")            # torres junto al agua
TOTAL = 7

render([
    (cover(F1, "GUÍA SECRETA DE GTA 6 🤫",
           'ESCANEA ESTE CARTEL Y DESBLOQUEAS UNA <span class="ye">EMISORA</span> <span class="mag">SECRETA</span>',
           'Cómo conseguir <span class="cy">The Vault</span> con la app WAiNK, paso a paso',
           [("pin", "CENTRO DE VICE CITY"), ("cam", "APP WAINK"), ("disc", "EMISORA NUEVA"),
            ("star", "EXTRA: 4 CARTELES")], 1, TOTAL, size=108),
     salida("G27a-1.jpg"), 1080, 1350),
    (info(F2, "ANTES DE EMPEZAR", "PASO 0 · REQUISITOS",
          [("pin", "DÓNDE", "CENTRO DE VICE CITY", "El club The Vault", "ye"),
           ("cam", "QUÉ NECESITAS", "LA APP WAINK", "En el móvil de tu personaje", "cy"),
           ("clock", "CUÁNTO TARDAS", "UN MOMENTO", "Son solo 3 pasos", "mag")], 2, TOTAL),
     salida("G27a-2.jpg"), 1080, 1350),
    (info(F3, "PASOS 1–3", "VICE CITY",
          [("pin", "PASO 1", "CLUB THE VAULT", "Ve al club The Vault, en el centro de Vice City", "ye"),
           ("eye", "PASO 2", "SU CARTEL", "Busca el cartel del club", "cy"),
           ("cam", "PASO 3", "ESCANÉALO CON WAINK", "Abre WAiNK en el móvil y escanea el cartel", "mag")],
          3, TOTAL),
     salida("G27a-3.jpg"), 1080, 1350),
    (info(F4, "RECOMPENSA", "EMISORA NUEVA",
          [("trophy", "RECOMPENSA", "THE VAULT", "Una emisora nueva en la radio", "ye"),
           ("disc", "QUÉ ES", "UNA EMISORA DE RADIO", "Se suma a las emisoras del juego", "cy"),
           ("check", "EN TOTAL", "3 PASOS", "Ir, buscar el cartel y escanearlo", "mag")], 4, TOTAL),
     salida("G27a-4.jpg"), 1080, 1350),
    (info(F5, "PASO EXTRA", "SI QUIERES MÁS",
          [("eye", "EXTRA", "4 CARTELES MÁS", "Repartidos por La Perle y Crosstown", "ye"),
           ("cam", "CÓMO", "ESCANÉALOS CON WAINK", "Igual que el de The Vault", "cy"),
           ("star", "PREMIO", "OTRA LISTA SECRETA", "Se desbloquea al escanear los 4", "mag")], 5, TOTAL),
     salida("G27a-5.jpg"), 1080, 1350),
    (info(F6, "ERRORES TÍPICOS", "NO TE PASES DE LISTO",
          [("x", "ERROR 1", "BUSCARLA EN LA RADIO", "No sale hasta que escaneas el cartel", "ye"),
           ("alert", "ERROR 2", "UN CARTEL CUALQUIERA", "Tiene que ser el del club The Vault", "cy"),
           ("eye", "ERROR 3", "QUEDARTE EN UNA", "Te dejas la lista extra de los 4 carteles", "mag")],
          6, TOTAL, pos="center 30%"),
     salida("G27a-6.jpg"), 1080, 1350),
    (close(F7, "GUÁRDALO 📌<br>para cuando juegues", "¿Qué secreto quieres ahora? 👇",
           [("save", "GUARDA"), ("chat", "COMENTA"), ("send", "COMPARTE")], 7, TOTAL, size=110),
     salida("G27a-7.jpg"), 1080, 1350),
])
