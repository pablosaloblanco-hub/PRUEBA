"""Reels-guía (formato M en vídeo): pasos de una guía o un secreto sobre capturas permitidas o gameplay de Pablo.

Estilo: cada diapositiva lleva un zoom y un barrido lento (Ken Burns) sobre la imagen o el clip, el texto
grande con el número de paso y la zona, una barra de progreso y, antes de cada corte, la miniatura de la
siguiente («SIGUIENTE ➜»). Las diapositivas se unen con un barrido y un «whoosh», sobre música propia.

Guion (JSON):
{
  "salida_fps": 30, "bpm": 118,
  "diapositivas": [
    {"tipo": "portada", "imagen": "Places/Vice City/Vice_City_27.jpg", "kicker": "GUÍA SECRETA DE GTA 6 🤫",
     "titulo": "ESCANEA ESTE CARTEL…", "sub": "…", "dur": 3.0},
    {"tipo": "paso", "video": "trabajo/grabaciones/g5_27_1904.mp4", "inicio": 120.0, "paso": "PASO 1",
     "zona": "CENTRO DE VICE CITY", "titulo": "VE AL CLUB THE VAULT", "sub": "…"},
    {"tipo": "cierre", "imagen": "…", "titulo": "GUÁRDALO 📌", "sub": "¿Qué secreto quieres ahora? 👇"}
  ]
}
Opcional por diapositiva con imagen: "barrido": [desde, hasta] (0–1, posición horizontal del recorte 9:16 al
empezar y al acabar; por defecto alterna 0,2→0,75 y 0,75→0,2) para que el Ken Burns no acabe en algo que no debe
verse; la miniatura «SIGUIENTE» usa el mismo punto de partida. "mantener": ["WAiNK"] deja esas palabras del título
tal cual, sin pasar por las mayúsculas automáticas.
Las imágenes se buscan en trabajo/capturas/ (o ruta relativa a la raíz). Ninguna puede estar en
config/capturas_bloqueadas.txt (lo comprueba `validar`).
"""
from __future__ import annotations

import html
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from .efectos import ANCHO, ALTO, EMOJI, ESC, FUENTE, SR, VANCHO, VALTO, _Pintor, guardar_wav, sonido
from .reglas import RAIZ, TRABAJO, reglas

FPS = 30
TRANS = 0.32          # duración del barrido entre diapositivas
DUR = {"portada": 3.0, "paso": 3.4, "cierre": 2.6}
AMARILLO, CIAN, MAGENTA, OSCURO = "#ffd23f", "#3ee0ff", "#ff4fd8", "#0b0612"
CREDITO = "Imágenes: Rockstar Games · Cuenta fan · No oficial"


def _ruta(x: str) -> Path:
    p = Path(x)
    for base in (TRABAJO / "capturas", RAIZ):
        if (base / p).exists():
            return base / p
    if p.exists():
        return p
    raise FileNotFoundError(x)


def _e(t: str) -> str:
    return html.escape(t or "").replace("\n", "<br>")


def _titulo(d: dict, defecto: str = "") -> str:
    """Título escapado; las palabras de "mantener" (p. ej. WAiNK) no pasan por text-transform:uppercase."""
    t = _e(d.get("titulo", defecto))
    for w in d.get("mantener") or []:
        t = t.replace(_e(w), f'<span style="text-transform:none">{_e(w)}</span>')
    return t


# ---------------------------------------------------------------- capas de texto (HTML → PNG)
def _capa_html(d: dict, n: int, total: int, credito: str = CREDITO) -> str:
    tipo = d.get("tipo", "paso")
    barra = "".join(
        f'<div style="flex:1;height:8px;border-radius:4px;margin:0 3px;background:'
        f'{AMARILLO if i <= n else "rgba(255,255,255,.28)"}"></div>' for i in range(total))
    cab = (f'<div style="position:absolute;left:26px;right:26px;top:26px;display:flex">{barra}</div>'
           f'<div style="position:absolute;left:30px;top:52px;font-family:{FUENTE},{EMOJI};font-size:30px;'
           'color:#fff;letter-spacing:1px;text-shadow:0 3px 8px #000">GTA 6 ESPAÑOL 🇪🇸</div>')
    sombra = ('<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,6,18,.78) 0%,'
              'rgba(11,6,18,0) 24%,rgba(11,6,18,0) 44%,rgba(11,6,18,.88) 72%,rgba(11,6,18,.97) 100%)"></div>')
    pie = (f'<div style="position:absolute;left:0;right:0;bottom:26px;text-align:center;font-family:Inter;'
           f'font-weight:700;font-size:17px;color:rgba(255,255,255,.8);text-shadow:0 2px 4px #000">'
           f'@gta6espa{" · " + credito if credito else ""}</div>')
    titulo_css = (f"font-family:{FUENTE},{EMOJI};text-transform:uppercase;line-height:.95;letter-spacing:-1px;"
                  "color:#fff;-webkit-text-stroke:3px #000;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,.55)")
    sub_css = ("font-family:Inter;font-weight:800;font-size:30px;line-height:1.2;color:#fff;margin-top:18px;"
               "text-shadow:0 3px 8px #000")
    if tipo == "portada":
        cuerpo = (f'<div style="position:absolute;left:36px;right:36px;bottom:170px">'
                  f'<div style="display:inline-block;background:{AMARILLO};color:{OSCURO};font-family:{FUENTE},{EMOJI};'
                  f'font-size:30px;padding:8px 18px;border-radius:10px;transform:rotate(-2deg);'
                  f'box-shadow:0 0 24px rgba(255,210,63,.6)">{_e(d.get("kicker", "GUÍA SECRETA DE GTA 6 🤫"))}</div>'
                  f'<div style="{titulo_css};font-size:78px;margin-top:22px">{_titulo(d)}</div>'
                  f'<div style="{sub_css}">{_e(d.get("sub"))}</div></div>')
    elif tipo == "cierre":
        cuerpo = (f'<div style="position:absolute;left:36px;right:36px;top:0;bottom:0;display:flex;'
                  'flex-direction:column;justify-content:center;align-items:center;text-align:center">'
                  f'<div style="{titulo_css};font-size:110px;color:{AMARILLO}">{_titulo(d, "GUÁRDALO 📌")}</div>'
                  f'<div style="{sub_css};font-size:36px">{_e(d.get("sub", "¿Qué secreto quieres ahora? 👇"))}</div>'
                  '<div style="display:flex;gap:14px;margin-top:34px">'
                  + "".join(f'<div style="font-family:{FUENTE},{EMOJI};font-size:28px;color:{OSCURO};background:{c};'
                            f'padding:10px 18px;border-radius:12px">{t}</div>'
                            for t, c in (("📌 GUARDA", AMARILLO), ("💬 COMENTA", CIAN), ("↗ COMPARTE", MAGENTA)))
                  + "</div></div>")
    else:
        zona = (f'<div style="display:inline-block;margin-left:12px;font-family:Inter;font-weight:900;font-size:24px;'
                f'color:{OSCURO};background:{CIAN};padding:8px 14px;border-radius:999px">📍 {_e(d["zona"])}</div>'
                if d.get("zona") else "")
        cuerpo = (f'<div style="position:absolute;left:36px;right:36px;bottom:150px">'
                  f'<div><span style="display:inline-block;font-family:{FUENTE};font-size:34px;color:{OSCURO};'
                  f'background:{AMARILLO};padding:8px 18px;border-radius:10px;box-shadow:6px 6px 0 #000">'
                  f'{_e(d.get("paso", f"PASO {n}"))}</span>{zona}</div>'
                  f'<div style="{titulo_css};font-size:70px;margin-top:20px">{_titulo(d)}</div>'
                  f'<div style="{sub_css}">{_e(d.get("sub"))}</div></div>')
    return (f'<div style="position:relative;width:{ANCHO}px;height:{ALTO}px;overflow:hidden">'
            f'{sombra}{cab}{cuerpo}{pie}</div>')


def _miniatura_html(ruta_img: str, desde: float = 0.5) -> str:
    import base64
    import io
    from PIL import Image
    im = Image.open(ruta_img).convert("RGB")
    w, h = im.size
    lado = min(w, int(h * 190 / 300))
    x0 = int((w - lado) * min(1.0, max(0.0, desde)))
    im = im.crop((x0, 0, x0 + lado, h)).resize((380, 600))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=82)
    ruta_img = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    return (f'<div id="m" style="display:inline-block;padding:10px;background:{OSCURO};border:4px solid {AMARILLO};'
            'border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.6)">'
            f'<div style="width:190px;height:300px;border-radius:14px;background:url(\'{ruta_img}\') center/cover"></div>'
            f'<div style="font-family:{FUENTE};font-size:22px;color:{AMARILLO};text-align:center;margin-top:8px">'
            'SIGUIENTE ➜</div></div>')


# ---------------------------------------------------------------- fondo animado
def _fondo(d: dict, i: int, dur: float, ruta: Path) -> None:
    lado = 1 if i % 2 == 0 else -1
    a, b = (0.2, 0.55) if lado > 0 else (0.75, -0.55)
    if d.get("barrido"):
        desde, hasta = (float(v) for v in d["barrido"])
        a, b = desde, hasta - desde
    if d.get("video"):
        src = ["-ss", f"{float(d.get('inicio', 0)):.2f}", "-t", f"{dur:.3f}", "-i", str(_ruta(d["video"]))]
        vf = (f"scale=-2:{int(VALTO * 1.12)}:flags=lanczos,crop={int(VANCHO * 1.12)}:{int(VALTO * 1.12)}:"
              f"x='(iw-ow)*({0.5 + 0.08 * lado})':y=0,"
              f"zoompan=z='1+0.0016*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={VANCHO}x{VALTO}:fps={FPS}")
    else:
        src = ["-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.3f}", "-i", str(_ruta(d["imagen"]))]
        alto = int(VALTO * 1.12)
        vf = (f"scale=-2:{alto}:flags=lanczos,crop={int(VANCHO * 1.1)}:{alto}:x='(iw-ow)*({a}+{b}*t/{dur:.3f})':y=0,"
              f"scale={VANCHO}:{VALTO}:flags=lanczos")
    vf += ",eq=saturation=1.15:contrast=1.04,setsar=1,format=yuv420p"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *src, "-vf", vf, "-an", "-r", str(FPS),
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(ruta)], check=True)


def _diapositiva(fondo: Path, capa: Path, mini: Path | None, dur: float, ruta: Path) -> None:
    entradas = ["-i", str(fondo), "-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.3f}", "-i", str(capa)]
    filtro = (f"[1]format=rgba,fade=in:st=0:d=0.28:alpha=1[c];"
              f"[0][c]overlay=0:'max(0,{46 * ESC:.0f}-{46 * ESC:.0f}*t/0.28)'[v0]")
    salida = "[v0]"
    if mini:
        entradas += ["-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.3f}", "-i", str(mini)]
        ini = max(dur - 0.85, 0.3)
        filtro += (f";[v0][2]overlay=x='W-(w+{26 * ESC:.0f})*min(1,max(0,(t-{ini:.2f})/0.25))':y={170 * ESC:.0f}:"
                   f"enable='gte(t,{ini:.2f})'[v1]")
        salida = "[v1]"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *entradas, "-filter_complex", filtro, "-map", salida,
                    "-t", f"{dur:.3f}", "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
                    "-pix_fmt", "yuv420p", str(ruta)], check=True)


# ---------------------------------------------------------------- música propia
def _musica(total: float, bpm: float, ruta: Path) -> Path:
    n = int(total * SR)
    t = np.arange(n) / SR
    beat = 60.0 / bpm
    x = np.zeros(n)
    for k in range(int(total / beat) + 1):
        i0 = int(k * beat * SR)
        m = min(n - i0, int(0.25 * SR))
        if m <= 0:
            continue
        tt = np.arange(m) / SR
        x[i0:i0 + m] += 0.9 * np.sin(2 * np.pi * (55 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)     # bombo
        h0 = int((k + 0.5) * beat * SR)
        hm = min(n - h0, int(0.05 * SR))
        if hm > 0:
            x[h0:h0 + hm] += 0.18 * np.random.default_rng(k).standard_normal(hm) * np.exp(-np.arange(hm) / SR * 80)
    notas = [55.0, 55.0, 65.41, 49.0]
    for k in range(int(total / (beat * 2)) + 1):
        f = notas[k % 4]
        i0 = int(k * beat * 2 * SR)
        m = min(n - i0, int(beat * 2 * SR))
        if m > 0:
            tt = np.arange(m) / SR
            x[i0:i0 + m] += 0.22 * np.sign(np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 1.4)
    x += 0.05 * np.sin(2 * np.pi * 220 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * t / (beat * 8)))
    x *= np.clip(t / 0.4, 0, 1) * np.clip((total - t) / 0.8, 0, 1)
    x /= max(1e-6, np.abs(x).max()) / 0.8
    return guardar_wav(x.astype(np.float32), ruta)


def montar(ruta_guion: Path, salida: Path) -> Path:
    g = json.loads(Path(ruta_guion).read_text(encoding="utf-8"))
    diap = g["diapositivas"]
    total_n = len(diap)
    # Si todo el fondo es gameplay de Pablo (vídeo, sin imágenes de Rockstar), el vídeo no lleva crédito (Pablo, 07/12).
    solo_gameplay = all(d.get("video") and not d.get("imagen") for d in diap)
    credito = g.get("credito_video", "" if solo_gameplay else CREDITO)
    with tempfile.TemporaryDirectory() as tmp_s:
        tmp = Path(tmp_s)
        duraciones = [float(d.get("dur") or DUR.get(d.get("tipo", "paso"), 3.2)) for d in diap]
        partes = []
        with _Pintor(ESC) as pintor:  # maqueta 720×1280 pintada a 1080×1920
            for i, d in enumerate(diap):
                capa = pintor._pinta(_capa_html(d, i, total_n, credito), tmp / f"c{i}.png", None)
                mini = None
                if i + 1 < total_n:
                    sig = diap[i + 1]
                    img = sig.get("imagen")
                    desde = float(sig["barrido"][0]) if sig.get("barrido") else 0.5
                    if not img and sig.get("video"):
                        img_p = tmp / f"s{i}.jpg"
                        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{float(sig.get('inicio', 0)) + 0.5:.2f}",
                                        "-i", str(_ruta(sig["video"])), "-frames:v", "1", str(img_p)], check=True)
                        img = str(img_p)
                    mini = pintor._pinta(_miniatura_html(str(_ruta(img)), desde), tmp / f"m{i}.png", "#m")
                fondo = tmp / f"f{i}.mp4"
                _fondo(d, i, duraciones[i] + TRANS, fondo)
                parte = tmp / f"p{i}.mp4"
                _diapositiva(fondo, capa, mini, duraciones[i] + TRANS, parte)
                partes.append(parte)
        # barridos entre diapositivas
        entradas, filtro, prev, offset = [], [], "[0:v]", 0.0
        for p in partes:
            entradas += ["-i", str(p)]
        for i in range(1, len(partes)):
            offset += duraciones[i - 1]
            out = f"[x{i}]"
            filtro.append(f"{prev}[{i}:v]xfade=transition=slideleft:duration={TRANS}:offset={offset:.3f}{out}")
            prev = out
        total = sum(duraciones) + TRANS
        video = tmp / "v.mp4"
        cmd = ["ffmpeg", "-loglevel", "error", "-y", *entradas]
        if filtro:
            cmd += ["-filter_complex", ";".join(filtro), "-map", prev]
        cmd += ["-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", str(video)]
        subprocess.run(cmd, check=True)
        # audio: música + whoosh en cada corte + ding al final
        musica = _musica(total, float(g.get("bpm", 118)), tmp / "m.wav")
        whoosh = guardar_wav(sonido("whoosh"), tmp / "w.wav")
        ding = guardar_wav(sonido("ding"), tmp / "d.wav")
        a_in = ["-i", str(musica)]
        mezcla, etiquetas, t_acum = [], ["[1:a]volume=0.55[m]"], 0.0
        for i in range(1, len(partes)):
            t_acum += duraciones[i - 1]
            a_in += ["-i", str(whoosh)]
            k = len(a_in) // 2
            etiquetas.append(f"[{k}:a]adelay={int((t_acum - 0.12) * 1000)}|{int((t_acum - 0.12) * 1000)},volume=0.7[w{i}]")
            mezcla.append(f"[w{i}]")
        a_in += ["-i", str(ding)]
        k = len(a_in) // 2
        fin = int((total - duraciones[-1] + 0.3) * 1000)
        etiquetas.append(f"[{k}:a]adelay={fin}|{fin},volume=0.8[dg]")
        mezcla.append("[dg]")
        af = ";".join(etiquetas) + ";[m]" + "".join(mezcla) + f"amix=inputs={1 + len(mezcla)}:normalize=0,atrim=0:{total:.3f}[a]"
        salida.parent.mkdir(parents=True, exist_ok=True)
        # mismo tope de tamaño que los demás Reels (formatos.tamano_max_mb): cabe en la subida a Drive
        max_mb = reglas()["formatos"]["tamano_max_mb"]
        for factor in (1.0, 0.85, 0.7):
            kbps = max(int(max_mb * 8_000_000 * 0.93 / max(total, 1) / 1000 * factor) - 96, 300)
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(video), *a_in, "-filter_complex", af,
                            "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "medium",
                            "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 1.3)}k", "-bufsize", f"{kbps * 2}k",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-shortest",
                            "-movflags", "+faststart", str(salida)], check=True)
            if salida.stat().st_size <= max_mb * 1_000_000:
                break
    return salida
