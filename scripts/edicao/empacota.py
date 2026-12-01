"""Junta todas as transcrições de <edit-dir>/transcricoes/ em um markdown por frases.

É a visão principal de leitura para decidir cortes (ideia do video-use:
takes_packed.md). Cada frase quebra em silêncio >= --silencio (padrão 0,5s)
ou troca de falante, com [início-fim] em segundos da fonte.

Uso:
  python3 scripts/edicao/empacota.py --edit-dir projects/X/edicao
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import carrega_transcricao  # noqa: E402


def frases(words: list[dict], limiar: float) -> list[dict]:
    out, atual, fim_ant, falante = [], [], None, None

    def fecha() -> None:
        if atual:
            txt = " ".join(w["text"].strip() for w in atual)
            out.append({"start": atual[0]["start"], "end": atual[-1]["end"], "text": txt,
                        "falante": falante})
            atual.clear()

    for w in words:
        if w.get("type") == "spacing" or w.get("start") is None:
            continue
        spk = w.get("speaker_id")
        if atual and ((spk and falante and spk != falante) or (fim_ant is not None and w["start"] - fim_ant >= limiar)):
            fecha()
        if not atual:
            falante = spk
        t = w["text"].strip()
        if w.get("type") == "audio_event" and not t.startswith("("):
            w = {**w, "text": f"({t})"}
        atual.append(w)
        fim_ant = w["end"]
    fecha()
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--edit-dir", type=Path, required=True)
    ap.add_argument("--silencio", type=float, default=0.5)
    a = ap.parse_args()
    pasta = a.edit_dir.resolve() / "transcricoes"
    arquivos = sorted(pasta.glob("*.json"))
    if not arquivos:
        sys.exit(f"nenhuma transcrição em {pasta}")

    linhas = ["# Transcrição empacotada", "",
              f"Frases quebradas em silêncio ≥ {a.silencio:.1f}s ou troca de falante. "
              "Tempos em segundos da fonte; use-os no EDL.", ""]
    for arq in arquivos:
        t = carrega_transcricao(arq)
        fs = frases(t.get("words", []), a.silencio)
        linhas.append(f"## {arq.stem}  (duração {t.get('duracao', 0):.1f}s, {len(fs)} frases, motor {t.get('motor')})")
        for f in fs:
            spk = f["falante"] or ""
            spk = f" S{spk.replace('speaker_', '')}" if spk else ""
            linhas.append(f"  [{f['start']:07.2f}-{f['end']:07.2f}]{spk} {f['text']}")
        linhas.append("")
    saida = a.edit_dir.resolve() / "transcricao.md"
    saida.write_text("\n".join(linhas), encoding="utf-8")
    print(f"ok: {saida}")


if __name__ == "__main__":
    main()
