"""Aplica o EDL aprovado: corta o vídeo bruto e gera a base para o motion.

Regras de produção (video-use, não negociáveis):
  1. Extração por segmento → concat sem perda (-c copy). Nunca um filtergraph
     único com tudo (re-encoda tudo duas vezes quando entram os gráficos).
  2. Fade de 30ms no áudio em toda borda de corte (senão estala).
  3. Todos os segmentos com o MESMO fps/resolução (concat exige).
  4. Tempos de saída = palavra.start − segmento.start + offset do segmento,
     com offset somado pela duração REAL de cada segmento extraído
     (arredondamento de frame não acumula deriva).

Saída padrão do hub: 1920x1080, 23,976 fps (24000/1001), H.264 + AAC 48 kHz.
Fonte vertical ou de outra proporção entra inteira, com barras azul-escuro.
Fonte HDR (HLG/PQ, iPhone) é convertida para SDR Rec.709.

Gera em <edit-dir>/:
  base.mp4              vídeo cortado (com áudio) — vai para o Remotion
  timeline_saida.json   palavras no tempo da saída + mapa dos segmentos
  legendas.srt          legenda no tempo da saída (entregável/acessibilidade)

Uso:
  python3 scripts/edicao/corta.py projects/X/edicao/edl.json
  python3 scripts/edicao/corta.py projects/X/edicao/edl.json --rascunho   # 960x540 rápido
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import (ALTURA, COR_FUNDO_PAD, LARGURA, carrega_transcricao, duracao_video,  # noqa: E402
                    ffprobe_json, parse_fps, rel_raiz, resolve, so_palavras, srt_ts, tc)

GRADES = {
    "nenhum": "",
    "sutil": "eq=contrast=1.03:saturation=0.98",
    "neutro": "eq=contrast=1.06:saturation=1.0,curves=master='0/0 0.25/0.23 0.75/0.77 1/1'",
    "quente": "eq=contrast=1.08:saturation=0.95,colorbalance=rm=0.03:bm=-0.02:rh=0.04:bh=-0.03",
}
HDR = {"smpte2084", "arib-std-b67"}
# mesma regra de src/brand/quebraDeLinha.ts: não terminar legenda em artigo/preposição
CURTAS = set("o a os as um uma uns umas de do da dos das no na nos nas em ao aos à às e ou com sem para pra "
             "por pelo pela pelos pelas que se nem mas é".split())
TONEMAP = ("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,"
           "zscale=t=bt709:m=bt709:r=tv,format=yuv420p")


def filtro_grade(g: str | None) -> str:
    if not g:
        return ""
    if re.fullmatch(r"[a-z_]+", g):
        if g not in GRADES:
            sys.exit(f"grade desconhecido '{g}'. Opções: {', '.join(GRADES)} ou um filtro ffmpeg cru")
        return GRADES[g]
    return g


def eh_hdr(v: Path) -> bool:
    s = (ffprobe_json(v, "-select_streams", "v:0", "-show_entries", "stream=color_transfer").get("streams") or [{}])[0]
    return s.get("color_transfer") in HDR


def extrai(fonte: Path, ini: float, dur: float, saida: Path, fps: str, grade: str, w: int, h: int,
           rascunho: bool) -> None:
    vf = []
    if eh_hdr(fonte):
        vf.append(TONEMAP)
    vf.append(f"scale={w}:{h}:force_original_aspect_ratio=decrease:flags=lanczos")
    vf.append(f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color={COR_FUNDO_PAD}")
    vf.append("setsar=1")
    if grade:
        vf.append(grade)
    fo = max(0.0, dur - 0.03)
    preset, crf = ("ultrafast", "26") if rascunho else ("medium", "16")
    cmd = ["ffmpeg", "-y", "-v", "error", "-ss", f"{ini:.3f}", "-i", str(fonte), "-t", f"{dur:.3f}",
           "-vf", ",".join(vf), "-r", fps,
           "-af", f"afade=t=in:st=0:d=0.03,afade=t=out:st={fo:.3f}:d=0.03",
           "-c:v", "libx264", "-preset", preset, "-crf", crf, "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
           "-movflags", "+faststart", str(saida)]
    subprocess.run(cmd, check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("edl", type=Path)
    ap.add_argument("--rascunho", action="store_true", help="960x540 ultrafast, só para conferir cortes")
    ap.add_argument("--fps", default=None, help="padrão: o do EDL, senão 24000/1001 (23,976)")
    a = ap.parse_args()

    edl_path = a.edl.resolve()
    edit = edl_path.parent
    edl = json.loads(edl_path.read_text(encoding="utf-8"))
    fps = parse_fps(a.fps or edl.get("fps") or "24000/1001")
    w, h = (960, 540) if a.rascunho else (LARGURA, ALTURA)
    grade = filtro_grade(edl.get("grade"))
    pasta = edit / ("segmentos_rascunho" if a.rascunho else "segmentos")
    pasta.mkdir(exist_ok=True)
    for velho in pasta.glob("seg_*.mp4"):
        velho.unlink()

    fontes = {k: resolve(v, edit) for k, v in edl["sources"].items()}
    transc = {}
    for k in fontes:
        p = edit / "transcricoes" / f"{k}.json"
        transc[k] = so_palavras(carrega_transcricao(p)) if p.exists() else []

    segs, palavras, offset = [], [], 0.0
    print(f"cortando {len(edl['ranges'])} trecho(s) @ {fps} fps, {w}x{h}")
    for i, r in enumerate(edl["ranges"]):
        fonte, ini, fim = fontes[r["source"]], float(r["start"]), float(r["end"])
        if fim <= ini:
            sys.exit(f"trecho {i} com fim <= início")
        # regra: nunca cortar dentro de palavra
        for p in transc[r["source"]]:
            for borda in (ini, fim):
                if p["start"] + 0.02 < borda < p["end"] - 0.02:
                    print(f"  AVISO: trecho {i} corta DENTRO de '{p['text']}' ({p['start']:.2f}-{p['end']:.2f}) em {borda:.2f}s")
        out = pasta / f"seg_{i:03d}.mp4"
        extrai(fonte, ini, fim - ini, out, fps, grade, w, h, a.rascunho)
        real = duracao_video(out)
        for p in transc[r["source"]]:
            if p["end"] <= ini or p["start"] >= fim:
                continue
            palavras.append({"text": p["text"], "start": round(max(p["start"], ini) - ini + offset, 3),
                             "end": round(min(p["end"], fim) - ini + offset, 3), "segmento": i})
        segs.append({"i": i, "fonte": r["source"], "inicio_fonte": ini, "fim_fonte": fim,
                     "inicio_saida": round(offset, 3), "duracao": round(real, 3), "nota": r.get("beat") or r.get("quote", "")})
        print(f"  [{i:03d}] {r['source']} {ini:8.2f}-{fim:8.2f} → saída {tc(offset)}  ({real:.2f}s)")
        offset += real

    lista = edit / "_concat.txt"
    lista.write_text("".join(f"file '{s}'\n" for s in sorted(pasta.glob('seg_*.mp4'))))
    base = edit / ("base_rascunho.mp4" if a.rascunho else "base.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lista),
                    "-c", "copy", "-movflags", "+faststart", str(base)], check=True)
    lista.unlink()
    total = duracao_video(base)

    if not a.rascunho:
        tl = {"video": rel_raiz(base), "fps": fps, "largura": w, "altura": h, "duracao": round(total, 3),
              "segmentos": segs, "palavras": palavras}
        (edit / "timeline_saida.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
        srt, bloco = [], []
        for k, p in enumerate(palavras):
            bloco.append(p)
            prox = palavras[k + 1] if k + 1 < len(palavras) else None
            curta = p["text"].lower().strip(",.") in CURTAS
            if prox is None or prox["start"] - p["end"] > 0.4 or p["text"].endswith((".", "?", "!")) \
                    or (len(bloco) >= 7 and not curta) or len(bloco) >= 10:
                srt += [str(len(srt) // 4 + 1), f"{srt_ts(bloco[0]['start'])} --> {srt_ts(bloco[-1]['end'])}",
                        " ".join(b["text"] for b in bloco), ""]
                bloco = []
        (edit / "legendas.srt").write_text("\n".join(srt), encoding="utf-8")

    esperado = sum(float(r["end"]) - float(r["start"]) for r in edl["ranges"])
    print(f"ok: {base}  ({tc(total)}; EDL somava {tc(esperado)}, diferença {total - esperado:+.2f}s)")


if __name__ == "__main__":
    main()
