"""SFX da Retrospectiva P02 (VS05) com gravações reais CC0 da biblioteca compartilhada `sfx/` (nada sintetizado).

Os eventos vêm de dois lugares:
  - tempos fixos da montagem (janela fala → motion, volta da janela, assinatura, pops do mapa e do robô);
  - picos de movimento do próprio .mov (pans entre telas dentro dos blocos), para o som cair no quadro do gesto.
Mix: whoosh grande nas janelas, swoosh curto e baixo nos pans, pop limpo nos surgimentos, grave macio no pouso do logo.
Saída: WAV 48 kHz estéreo do tamanho do .mov, alinhado ao quadro 0, normalizado a −16 LUFS com pico < −4 dBTP.
Uso: python3 scripts/sfx-p02.py <motion.mov> <saida.wav>   (só ffmpeg, sem numpy)
"""
import subprocess
import sys

FPS = 24000 / 1001
SFX = "sfx/"
GRANDE = SFX + "whoosh/fs-169867-swoosh.ogg"  # 2,1 s, grave e liso (centroide ~530 Hz)
PAN = SFX + "transition/fs-786514-swoosh-v2.ogg"  # 0,3 s, ar macio
POP = SFX + "pop/fs202230.ogg"  # pop limpo, sem ruído
POUSO = SFX + "impact/kenney-impact-impactsoft-heavy-000.ogg"  # grave macio

# pretos dos blocos na VS05 (s): a janela encolhe antes do preto e volta no fim dele
PRETOS = [(46.755, 50.342), (79.705, 139.806), (149.858, 164.706), (190.482, 230.522), (241.575, 266.558),
          (282.783, 307.849), (323.49, 330.33)]
ASSINATURA = 353.311
POPS = [49.80, 161.25, 264.57]  # mapa das lojas, mapa do Brasil, piscada do robô
EMPURRA = 10 / FPS

mov, saida = sys.argv[1], sys.argv[2]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mov],
                           capture_output=True, text=True, check=True).stdout)

# energia de movimento por quadro: média da diferença entre quadros (64×36)
out = subprocess.run(["ffmpeg", "-v", "error", "-i", mov, "-vf",
                      "scale=64:36,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-",
                      "-f", "null", "-"], capture_output=True, text=True, check=True).stdout
E = [float(l.split("=")[1]) for l in out.splitlines() if "YAVG=" in l]
E = [0.0] + E
sm = [sum(E[max(0, i - 1):i + 2]) / len(E[max(0, i - 1):i + 2]) for i in range(len(E))]


def picos(a, z, limiar, espaco=1.4):
    """picos locais de movimento em [a, z) s, separados por `espaco` s."""
    i0, i1 = int(a * FPS), min(int(z * FPS), len(sm) - 1)
    cand = [i for i in range(i0 + 1, i1) if sm[i] >= limiar and sm[i] >= sm[i - 1] and sm[i] >= sm[i + 1]]
    cand.sort(key=lambda i: -sm[i])
    escolhidos = []
    for i in cand:
        if all(abs(i - j) > espaco * FPS for j in escolhidos):
            escolhidos.append(i)
    return sorted(i / FPS for i in escolhidos)


# (arquivo, instante do pico do som no filme, offset do pico dentro do arquivo, ganho dB)
ev = []
for a, z in PRETOS:
    ev.append((GRANDE, a - EMPURRA / 2, 0.98, -10))  # janela empurrada pela 1ª tela
    ev.append((GRANDE, z + EMPURRA / 2, 0.98, -12))  # janela volta com a fala
    if z - a > 6:
        pico_bloco = max(sm[int(a * FPS):int(z * FPS)])
        for t in picos(a + 1.0, z - 0.8, pico_bloco * 0.35):
            ev.append((PAN, t, 0.18, -17))
for t in POPS:
    ev.append((POP, t, 0.0, -16))
ev.append((GRANDE, ASSINATURA - EMPURRA / 2, 0.98, -9))  # assinatura sobe e empurra o mosaico
ev.append((POUSO, ASSINATURA + 1.0, 0.0, -12))  # agi assentado
ev.append((POP, ASSINATURA + 2.6, 0.0, -18))  # "bank" completa

cmd = ["ffmpeg", "-v", "error", "-y"]
filtros = []
for k, (f, t, off, g) in enumerate(ev):
    cmd += ["-i", f]
    ms = max(0, int(round((t - off) * 1000)))
    filtros.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,adelay={ms}|{ms}[e{k}]")
filtros.append("".join(f"[e{k}]" for k in range(len(ev))) + f"amix=inputs={len(ev)}:normalize=0:dropout_transition=0,"
               f"apad,atrim=0:{dur:.4f},loudnorm=I=-16:TP=-4:LRA=11:linear=true,aresample=48000[mix]")
cmd += ["-filter_complex", ";".join(filtros), "-map", "[mix]", "-c:a", "pcm_s24le", saida]
subprocess.run(cmd, check=True)
print(f"ok {saida}: {len(ev)} eventos ({sum(1 for e in ev if e[0] == PAN)} pans)")
