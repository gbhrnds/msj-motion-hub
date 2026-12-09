"""Transcrição palavra a palavra de uma montagem (para achar as falas e sincar o motion).
Requer: pip install faster-whisper numpy  (e ffmpeg no PATH). O modelo "medium" (~1,5 GB) baixa na primeira vez.
Uso: python scripts/transcreve.py <montagem.mp4> <saida.json>
Saída: [[inicio_s, fim_s, "palavra"], ...]; também imprime as frases (pausas > 0,6 s) com o tempo de início e fim."""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

entrada, saida = sys.argv[1], sys.argv[2]
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", entrada, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
modelo = WhisperModel("medium", device="cpu", compute_type="int8")
segs, _ = modelo.transcribe(audio, language="pt", word_timestamps=True, vad_filter=False)
palavras = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
json.dump(palavras, open(saida, "w"), ensure_ascii=False)
frase = []
for p in palavras + [[1e9, 1e9, ""]]:
    if frase and p[0] - frase[-1][1] > 0.6:
        print(f"{frase[0][0]:7.2f}–{frase[-1][1]:7.2f}  " + " ".join(x[2] for x in frase))
        frase = []
    frase.append(p)
