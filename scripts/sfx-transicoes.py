"""Efeitos sonoros das telas de transição (lojas 05, mapa do Brasil 19, mapa-múndi 28, robô 35R).

Os sons casam com a animação porque são guiados por ela: o script mede quanto a imagem do .mov muda a cada quadro
(energia de movimento) e usa essa curva como envelope dos sons. Movimento forte vira whoosh e o pico vira impacto grave;
crescimento lento vira swell; surgimentos pequenos viram "pop".
Saída: WAV 48 kHz estéreo do tamanho do .mov, alinhado ao quadro 0, para uma trilha de áudio no Premiere.
Uso: python scripts/sfx-transicoes.py <motion.mov> <saida.wav>   (requer numpy e ffmpeg; sons sintetizados, sem bibliotecas)
"""
import subprocess
import sys
import wave

import numpy as np

FPS = 24000 / 1001
SR = 48000
W, H = 64, 36
# janelas das telas de transição na montagem P2-MONTAGEM-VS03 (s), com a entrada e a saída da janela do vídeo
JANELAS = {"05 lojas": (46.3, 50.8), "19 mapa do Brasil": (145.0, 150.4), "28 mapa-múndi": (210.7, 216.2), "35R robô": (246.8, 252.2)}
# surgimentos pequenos que pedem um "pop" (mapa aparece, sorriso, piscada do robô)
POPS = [49.80, 146.40, 249.72, 249.88]

mov, saida = sys.argv[1], sys.argv[2]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mov, "-vf", f"scale={W}:{H},format=rgba", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 4).astype(np.float32)
F = len(fr)
E = np.zeros(F)
E[1:] = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2, 3))
N = int(round(F / FPS * SR))
out = np.zeros((N, 2))
rng = np.random.default_rng(7)


def para_audio(curva, a, z):
    """curva por quadro → envelope por amostra no trecho [a, z) em segundos."""
    t = np.arange(int(a * SR), int(z * SR)) / SR
    return t, np.interp(t * FPS, np.arange(F), curva)


def filtra(x, corte):
    """passa-baixas de um polo com corte variável (Hz por amostra)."""
    k = 1 - np.exp(-2 * np.pi * corte / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k[i] * (x[i] - acc)
        y[i] = acc
    return y


for nome, (a, z) in JANELAS.items():
    seg = E.copy()
    m = np.zeros(F, bool)
    m[int(a * FPS):int(z * FPS)] = True
    seg[~m] = 0
    seg = np.convolve(seg, np.ones(3) / 3, "same")  # sem degraus entre quadros
    t, env = para_audio(seg, a, z)
    # cada tela na sua escala: movimentos discretos (mapa, robô) também soam, sem estourar os fortes
    env = np.clip(env / max(14.0, seg.max()), 0, 1)
    i0 = int(a * SR)
    # whoosh: ruído cujo brilho e volume seguem o movimento (mais rápido = mais agudo e mais alto)
    ruido = rng.standard_normal((len(t), 2))
    corte = 250 + 7000 * env**1.2
    wh = np.stack([filtra(ruido[:, c], corte) for c in range(2)], axis=1)
    wh -= np.stack([filtra(wh[:, c], np.full(len(t), 120.0)) for c in range(2)], axis=1)  # tira o grave embolado
    out[i0:i0 + len(t)] += wh * (env**0.9)[:, None] * 1.6
    # swell tonal discreto nos crescimentos lentos (loja montando, mapa abrindo)
    lento = np.clip(env * 3, 0, 1) * (env < 0.6)
    freq = 180 + 260 * np.cumsum(lento) / SR
    out[i0:i0 + len(t)] += (0.08 * np.sin(2 * np.pi * np.cumsum(freq) / SR) * lento)[:, None]
    # impacto grave no pico de cada movimento forte
    for p in np.where((seg[1:-1] > 38) & (seg[1:-1] >= seg[:-2]) & (seg[1:-1] > seg[2:]))[0] + 1:
        j = int(p / FPS * SR)
        n = int(0.35 * SR)
        tt = np.arange(n) / SR
        out[j:j + n] += (0.5 * np.sin(2 * np.pi * (55 + 40 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 9))[:, None]

for p in POPS:
    j = int(p * SR)
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    out[j:j + n] += (0.35 * np.sin(2 * np.pi * (1300 - 500 * tt / 0.12) * tt) * np.exp(-tt * 45))[:, None]

out *= 10 ** (-3 / 20) / max(1e-9, np.abs(out).max())  # pico em -3 dBFS
with wave.open(saida, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print("ok", saida, f"{N / SR:.3f}s")
