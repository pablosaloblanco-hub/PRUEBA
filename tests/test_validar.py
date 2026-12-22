from PIL import Image

from conftest import TEXTO_IG, TEXTO_TT
from gta6espa import validar


def errores(h):
    return [x.mensaje for x in h if x.nivel == "ERROR"]


def test_texto_correcto_instagram_y_tiktok():
    assert errores(validar.validar_texto(TEXTO_IG, "instagram", "carrusel")) == []
    assert errores(validar.validar_texto(TEXTO_TT, "tiktok", "carrusel")) == []


def test_falta_credito_y_hashtag():
    texto = "Comenta tu zona #GTA6 #GTAVI #ViceCity #Leonida"
    e = errores(validar.validar_texto(texto, "instagram", "carrusel"))
    assert any("crédito" in m for m in e)
    assert any("#GTA6Español" in m for m in e)


def test_instagram_exige_credito_completo():
    texto = TEXTO_IG.replace(" · Cuenta fan · No oficial", "")
    assert any("completo" in m for m in errores(validar.validar_texto(texto, "instagram", "carrusel")))


def test_tiktok_exige_parati():
    texto = TEXTO_TT.replace("#parati ", "")
    assert any("#parati" in m for m in errores(validar.validar_texto(texto, "tiktok", "carrusel")))


def test_demasiados_hashtags():
    texto = TEXTO_IG + " #PS5 #Xbox"
    assert any("máximo" in m for m in errores(validar.validar_texto(texto, "instagram", "carrusel")))


def test_dato_prohibido_sin_tildes_ni_mayusculas():
    texto = TEXTO_IG + "\nSale el 26 DE MAYO de 2026 y estará Disponible en PC"
    e = errores(validar.validar_texto(texto, "instagram", "carrusel"))
    assert sum("prohibido" in m for m in e) == 2


def test_spoiler_es_aviso():
    h = validar.validar_texto(TEXTO_IG + "\nOjo con el final del juego", "instagram", "carrusel")
    assert errores(h) == []
    assert any(x.nivel == "AVISO" and "spoiler" in x.mensaje for x in h)


def test_historia_sin_texto():
    assert validar.validar_texto("", "instagram", "historia") == []
    assert errores(validar.validar_texto("hola", "instagram", "historia"))


def test_imagen_tamano_y_formato(tmp_path):
    bien = tmp_path / "1.jpg"
    Image.new("RGB", (1080, 1350)).save(bien, "JPEG")
    assert validar.validar_imagen(bien, "carrusel") == []
    png = tmp_path / "2.png"
    Image.new("RGB", (1080, 1920)).save(png, "PNG")
    e = errores(validar.validar_imagen(png, "carrusel"))
    assert any("JPG" in m for m in e) and any("1080×1350" in m for m in e)


def test_capturas_prohibidas_y_carpeta(tmp_path):
    (tmp_path / "Places").mkdir()
    (tmp_path / "Places" / "vice.jpg").write_bytes(b"x")
    e = errores(validar.validar_capturas(["People/Lucia Caminos/x.jpg", "Jason Duval/y.jpg", "Places/vice.jpg"], tmp_path))
    assert sum("prohibida" in m for m in e) == 2 and not any("vice.jpg" in m for m in e)
    assert errores(validar.validar_capturas(["Trailer/z.jpg"], tmp_path))


def test_captura_inexistente(tmp_path):
    e = errores(validar.validar_capturas(["Places/Vice City/no_existe.jpg"], tmp_path))
    assert any("no existe" in m for m in e)


def test_personaje_intervalos_y_etiqueta_ia():
    from gta6espa import efectos
    from gta6espa.validar import validar_pieza
    tramos = [{"reacciones": [{"expresion": "susto", "t": 1.0, "dur": 1.0}]}, {"reacciones": []}]
    iv = efectos._intervalos_personaje({"personaje": {"fija": "neutral"}}, tramos, [0.0, 3.0], 6.0)
    assert [(e, a, b) for e, a, b, _ in iv] == [("neutral", 0.0, 1.0), ("susto", 1.0, 2.0), ("neutral", 2.0, 6.0)]
    p = {"id": "_x", "formato": "suelta", "redes": ["instagram"], "personaje": True,
         "textos": {"instagram": "Comenta SÍ o NO antes de ver el final"}, "medios": []}
    textos = [x.mensaje for x in validar_pieza(p)]
    assert any("Personaje creado con IA" in m for m in textos)
    assert any("carruseles" in m for m in textos)
    assert any("antes de ver el final" in m for m in textos)
