import os, sys, subprocess, json
from PIL import Image, ImageDraw, ImageFont
# uso: overlay.py entrada.mp4 salida.mp4 ventanas.json
ent, sal, vj = sys.argv[1:4]
import os; os.makedirs("/tmp/nicoreel", exist_ok=True)
G = os.environ.get("NICO_GESTOS", "trabajo/personaje/nico_gestos.mp4")  # vídeo de gestos de Nico (no se sube)
V = json.load(open(vj))  # [[destino_ini, destino_fin, origen_ini], ...]
TAM, X, Y = 330, 30, int(sys.argv[4]) if len(sys.argv) > 4 else 1190
# máscara redondeada + marco + etiqueta
m = Image.new("L", (TAM, TAM), 0); ImageDraw.Draw(m).rounded_rectangle([0,0,TAM-1,TAM-1], 36, fill=255); m.save("/tmp/nicoreel/mask.png")
f = Image.new("RGBA", (TAM, TAM), (0,0,0,0)); d = ImageDraw.Draw(f)
d.rounded_rectangle([0,0,TAM-1,TAM-1], 36, outline=(255,255,255,255), width=6)
fnt = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 25)
txt = "NICO · personaje IA"
w = d.textlength(txt, font=fnt); h = 38
d.rounded_rectangle([(TAM-w)/2-12, TAM-h-14, (TAM+w)/2+12, TAM-14], 12, fill=(124,58,237,235))
d.text(((TAM-w)/2, TAM-h-14+5), txt, font=fnt, fill="white")
f.save("/tmp/nicoreel/marco.png")
inputs = ["-i", ent, "-framerate", "30", "-loop", "1", "-i", "/tmp/nicoreel/mask.png", "-framerate", "30", "-loop", "1", "-i", "/tmp/nicoreel/marco.png"]
fc = []; last = "[0:v]"
for k, (a, b, o) in enumerate(V):
    dur = b - a + 0.3  # margen para que haya Nico en todos los fotogramas de la ventana
    inputs += ["-ss", str(max(o - 0.15, 0)), "-t", f"{dur:.3f}", "-i", G]
    idx = 3 + k
    fc.append(f"[{idx}:v]crop=560:560:315:48,scale={TAM}:{TAM},fps=30,format=rgba,setpts=PTS-STARTPTS+{max(a-0.15,0)}/TB[n{k}]")
    fc.append(f"[1:v]format=gray,trim=duration={b+0.4},setpts=PTS-STARTPTS[mk{k}]")
    fc.append(f"[n{k}][mk{k}]alphamerge[na{k}]")
    fc.append(f"{last}[na{k}]overlay={X}:{Y}:eof_action=pass:enable='between(t,{a},{b})'[v{k}]")
    fc.append(f"[v{k}][2:v]overlay={X}:{Y}:enable='between(t,{a},{b})':shortest=1[w{k}]")
    last = f"[w{k}]"
cmd = ["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-map",last,"-map","0:a","-c:v","libx264","-preset","slow","-crf","24","-maxrate","2.1M","-bufsize","4M","-pix_fmt","yuv420p","-c:a","copy","-movflags","+faststart",sal]
subprocess.run(cmd, check=True)
