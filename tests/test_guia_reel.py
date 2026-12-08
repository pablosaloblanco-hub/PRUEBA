from gta6espa import guia_reel


def test_capas_llevan_credito_y_progreso():
    d = [{"tipo": "portada", "titulo": "T"}, {"tipo": "paso", "paso": "PASO 1", "zona": "CENTRO", "titulo": "A"},
         {"tipo": "cierre"}]
    for i, x in enumerate(d):
        h = guia_reel._capa_html(x, i, len(d))
        assert "Cuenta fan · No oficial" in h and "Imágenes: Rockstar Games" in h
        assert h.count("flex:1;height:8px") == len(d)
    assert "📍 CENTRO" in guia_reel._capa_html(d[1], 1, 3)
    assert "GUÁRDALO" in guia_reel._capa_html(d[2], 2, 3)
