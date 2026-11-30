"""Datos públicos para el sistema de la web y la app (ver COORDINACION.md, apartado 3).

`python -m gta6espa exportar` escribe en compartido/datos/ solo lo que ya es público o se puede
publicar: títulos, fechas, redes, enlaces y fuentes. Nunca IDs de Drive o Metricool (viven en
trabajo/<id>/privado.yaml y piezas.cargar no los mezcla aquí), ni rutas de trabajo/.
"""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

from . import piezas
from .reglas import RAIZ

VERSION = 1
DESTINO = RAIZ / "compartido" / "datos"
AVISO = "Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive"
CAMPOS_PRIVADOS = {"drive", "metricool", "historial", "notas", "medios", "capturas"}
ESTADOS_PREVISTOS = {"revisada", "subida", "programada"}


def _fecha(p: dict) -> str | None:
    f = p.get("fecha")
    return str(f) if f else None


def _es_guia(p: dict) -> bool:
    return (p.get("tema_hashtag") or "").lower() == "#gta6guia" or str(p.get("id", "")).startswith("G2")


def _fuentes(p: dict) -> list[str]:
    for texto in (p.get("textos") or {}).values():
        m = re.search(r"Fuentes?:\s*([^.\n]+)", texto or "")
        if m:
            return [f.strip() for f in re.split(r",| y ", m.group(1)) if f.strip()]
    return []


def _texto_publico(p: dict) -> str:
    t = p.get("textos") or {}
    return (t.get("instagram") or t.get("tiktok") or t.get("youtube") or "").strip()


def _base(p: dict) -> dict:
    return {"id": p["id"], "titulo": p.get("titulo", ""), "formato": p.get("formato"),
            "fecha": _fecha(p), "redes": list(p.get("redes") or [])}


def publicaciones(lista: list[dict]) -> list[dict]:
    out = []
    for p in lista:
        if p.get("estado") != "publicada":
            continue
        d = _base(p)
        d.update({"tema": p.get("tema_hashtag", ""), "enlaces": dict(p.get("enlaces") or {}),
                  "texto": _texto_publico(p), "guia": _es_guia(p)})
        out.append(d)
    return sorted(out, key=lambda d: d["fecha"] or "", reverse=True)


def calendario(lista: list[dict], ahora: dt.datetime) -> list[dict]:
    corte = ahora.strftime("%Y-%m-%d %H:%M")
    out = [_base(p) | {"estado": p["estado"]} for p in lista
           if p.get("estado") in ESTADOS_PREVISTOS and (_fecha(p) or "") >= corte]
    return sorted(out, key=lambda d: d["fecha"])


def guias(lista: list[dict]) -> list[dict]:
    out = []
    for p in lista:
        if not _es_guia(p) or p.get("estado") not in ESTADOS_PREVISTOS | {"publicada"}:
            continue
        d = _base(p)
        d.update({"estado": p["estado"], "titulo_tiktok": p.get("titulo_tiktok", ""),
                  "texto": _texto_publico(p), "pasos_verificados": list(p.get("datos_usados") or []),
                  "fuentes": _fuentes(p), "enlaces": dict(p.get("enlaces") or {})})
        out.append(d)
    return sorted(out, key=lambda d: d["fecha"] or "")


def formatos() -> list[dict]:
    doc = RAIZ / "docs" / "formatos-reels.md"
    out = []
    if not doc.exists():
        return out
    for linea in doc.read_text(encoding="utf-8").splitlines():
        m = re.match(r"\|\s*([A-Z])\s*\|\s*\*\*(.+?)\*\*", linea)
        if m:
            out.append({"letra": m.group(1), "nombre": m.group(2).strip()})
    return out


def exportar(destino: Path = DESTINO, ahora: dt.datetime | None = None) -> list[Path]:
    ahora = ahora or dt.datetime.now()
    lista = [p for p in piezas.listar() if p.get("estado") != "descartada" and not str(p.get("id", "")).startswith("_")]
    destino.mkdir(parents=True, exist_ok=True)
    cabecera = {"version": VERSION, "generado": ahora.strftime("%Y-%m-%d %H:%M"), "aviso": AVISO}
    archivos = {"publicaciones.json": publicaciones(lista), "calendario.json": calendario(lista, ahora),
                "guias.json": guias(lista), "formatos.json": formatos()}
    rutas = []
    for nombre, datos in archivos.items():
        for d in datos if isinstance(datos, list) else []:
            assert not CAMPOS_PRIVADOS & set(d), f"campo privado en {nombre}"
        ruta = destino / nombre
        ruta.write_text(json.dumps(cabecera | {"datos": datos}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        rutas.append(ruta)
    return rutas
