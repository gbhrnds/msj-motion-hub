"""Finaliza o vídeo renderizado pelo Remotion: loudness + verificação.

  1. loudnorm em duas passadas (EBU R128). Padrão -16 LUFS / -1 dBTP: alvo de
     comunicação interna/streaming com fala (o video-use usa -14 para redes
     sociais: passe --lufs -14 se a peça for para Instagram/LinkedIn/YouTube).
     O vídeo é copiado sem re-encode (-c:v copy).
  2. ffprobe: resolução, fps, duração, streams.
  3. Medição final (integrated, true peak) para o relatório.

Uso:
  python3 scripts/edicao/finaliza.py projects/X/render/bruto_remotion.mp4 -o projects/X/render/MSJ_..._v1.mp4
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import ffprobe_json, tem_audio  # noqa: E402


def mede(arq: Path, i: float, tp: float, lra: float) -> dict:
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(arq), "-vn", "-af",
                        f"loudnorm=I={i}:TP={tp}:LRA={lra}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    s = p.stderr
    return json.loads(s[s.rfind("{"): s.rfind("}") + 1])


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entrada", type=Path)
    ap.add_argument("-o", "--saida", type=Path, required=True)
    ap.add_argument("--lufs", type=float, default=-16.0)
    ap.add_argument("--tp", type=float, default=-1.0)
    ap.add_argument("--lra", type=float, default=11.0)
    a = ap.parse_args()
    ent, sai = a.entrada.resolve(), a.saida.resolve()
    if sai.exists():
        sys.exit(f"{sai.name} já existe — nunca sobrescreva uma versão entregue; incremente o vN")
    sai.parent.mkdir(parents=True, exist_ok=True)

    if tem_audio(ent):
        m = mede(ent, a.lufs, a.tp, a.lra)
        print(f"medido: {m['input_i']} LUFS, pico {m['input_tp']} dBTP, LRA {m['input_lra']}")
        f = (f"loudnorm=I={a.lufs}:TP={a.tp}:LRA={a.lra}:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
             f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
             ":linear=true")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(ent), "-c:v", "copy", "-af", f,
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(sai)], check=True)
        fim = mede(sai, a.lufs, a.tp, a.lra)
        print(f"final:  {fim['input_i']} LUFS, pico {fim['input_tp']} dBTP")
    else:
        print("sem áudio: só copiando")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(ent), "-c", "copy", str(sai)], check=True)

    info = ffprobe_json(sai, "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate",
                        "-show_entries", "format=duration,size")
    for s in info["streams"]:
        print("  " + ", ".join(f"{k}={v}" for k, v in s.items() if k != "index"))
    fmt = info["format"]
    print(f"  duração {float(fmt['duration']):.2f}s, {int(fmt['size']) / 1e6:.1f} MB → {sai}")
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    if (v["width"], v["height"]) != (1920, 1080) or not re.fullmatch(r"24000/1001", v["r_frame_rate"]):
        print(f"  AVISO: fora do padrão do hub (1920x1080 @ 24000/1001): {v['width']}x{v['height']} @ {v['r_frame_rate']}")


if __name__ == "__main__":
    main()
