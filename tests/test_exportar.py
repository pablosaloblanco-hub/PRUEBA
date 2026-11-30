import datetime as dt
import json

from gta6espa import exportar


def test_exportar_sin_datos_privados(tmp_path):
    rutas = exportar.exportar(tmp_path, ahora=dt.datetime(2026, 11, 1))
    assert {r.name for r in rutas} == {"publicaciones.json", "calendario.json", "guias.json", "formatos.json"}
    for r in rutas:
        texto = r.read_text(encoding="utf-8")
        d = json.loads(texto)
        assert d["version"] == exportar.VERSION and "No oficial" in d["aviso"]
        for prohibido in ("drive.google", "static.metricool", "privado.yaml", "trabajo/", "@gmail"):
            assert prohibido not in texto, (r.name, prohibido)
        for item in d["datos"]:
            assert not exportar.CAMPOS_PRIVADOS & set(item)


def test_calendario_solo_futuro(tmp_path):
    exportar.exportar(tmp_path, ahora=dt.datetime(2026, 11, 30, 12, 0))
    cal = json.loads((tmp_path / "calendario.json").read_text(encoding="utf-8"))["datos"]
    assert all(c["fecha"] >= "2026-11-30 12:00" for c in cal)
    assert all(c["estado"] in {"revisada", "subida", "programada"} for c in cal)
