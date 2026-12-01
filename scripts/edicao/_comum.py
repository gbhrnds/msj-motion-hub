"""Funções compartilhadas pelo estúdio de edição (scripts/edicao/).

Pipeline adaptado de:
  - browser-use/video-use (MIT): transcrição palavra a palavra, transcrição
    empacotada, EDL, extração por segmento + concat sem perda, fades de 30ms,
    timeline_view, loudnorm em duas passadas.
  - heygen-com/hyperframes (Apache-2.0, skill media-use): lista de cortes a
    partir da transcrição (fillers/silêncio/faixas), checagem de qualidade da
    transcrição, regra de idioma do Whisper, agrupamento de legendas.
Veja scripts/edicao/README.md para os créditos e o que mudou.
"""

from __future__ import annotations

import json
import re
import subprocess
import unicodedata
from fractions import Fraction
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
TOKENS = json.loads((RAIZ / "brand" / "tokens.json").read_text(encoding="utf-8"))

# 23,976 fps do Brandbook do hub, como fração exata (24000/1001).
FPS_PADRAO = "24000/1001"
LARGURA = TOKENS["video"]["resolution"]["width"]
ALTURA = TOKENS["video"]["resolution"]["height"]
COR_FUNDO_PAD = TOKENS["colors"]["azulEscuro"]["hex"]


# ---------------------------------------------------------------- ffprobe ----


def ffprobe_json(caminho: Path, *args: str) -> dict:
    out = subprocess.run(
        ["ffprobe", "-v", "error", *args, "-of", "json", str(caminho)],
        capture_output=True, text=True, check=True,
    )
    return json.loads(out.stdout or "{}")


def duracao(caminho: Path) -> float:
    d = ffprobe_json(caminho, "-show_entries", "format=duration")
    return float(d.get("format", {}).get("duration") or 0.0)


def duracao_video(caminho: Path) -> float:
    """Duração do stream de vídeo (é a que o concat soma; o áudio pode diferir alguns ms)."""
    d = ffprobe_json(caminho, "-select_streams", "v:0", "-show_entries", "stream=duration")
    s = (d.get("streams") or [{}])[0]
    try:
        return float(s.get("duration"))
    except (TypeError, ValueError):
        return duracao(caminho)


def tem_audio(caminho: Path) -> bool:
    d = ffprobe_json(caminho, "-select_streams", "a", "-show_entries", "stream=index")
    return bool(d.get("streams"))


def parse_fps(valor: str) -> str:
    r = Fraction(str(valor).strip()).limit_denominator(1_000_000)
    if r <= 0:
        raise ValueError("fps precisa ser > 0")
    # 23.976 digitado à mão vira 24000/1001 (o valor real do NTSC film)
    if abs(float(r) - 24000 / 1001) < 0.001:
        return "24000/1001"
    if abs(float(r) - 30000 / 1001) < 0.001:
        return "30000/1001"
    return f"{r.numerator}/{r.denominator}"


# ------------------------------------------------------------ transcrição ----


def carrega_transcricao(caminho: Path) -> dict:
    return json.loads(caminho.read_text(encoding="utf-8"))


def so_palavras(transc: dict) -> list[dict]:
    return [w for w in transc.get("words", []) if w.get("type", "word") == "word"
            and (w.get("text") or "").strip() and w.get("start") is not None and w.get("end") is not None]


def normaliza(texto: str) -> str:
    """minúsculas, sem pontuação nas pontas. Mantém acentos (é ≠ e)."""
    t = unicodedata.normalize("NFC", texto.strip().lower())
    return re.sub(r"^[^\wÀ-ÿ]+|[^\wÀ-ÿ]+$", "", t)


def colapsa(texto: str) -> str:
    """Colapsa letras alongadas: 'ééé' -> 'é', 'hmmm' -> 'hm', 'ahnn' -> 'ahn'."""
    return re.sub(r"(.)\1+", r"\1", normaliza(texto))


def alongada(texto: str) -> bool:
    return bool(re.search(r"(.)\1{1,}", normaliza(texto))) and not normaliza(texto).isdigit()


# --------------------------------------------------------------- tempo -------


def srt_ts(seg: float) -> str:
    ms = int(round(max(0.0, seg) * 1000))
    h, r = divmod(ms, 3_600_000)
    m, r = divmod(r, 60_000)
    s, ms = divmod(r, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def tc(seg: float) -> str:
    m, s = divmod(max(0.0, seg), 60)
    return f"{int(m):02d}:{s:05.2f}"


def rel_raiz(p: Path) -> str:
    """Caminho relativo à raiz do repo (é o que staticFile() do Remotion enxerga)."""
    try:
        return str(p.resolve().relative_to(RAIZ))
    except ValueError:
        return str(p.resolve())


def resolve(caminho: str, base: Path) -> Path:
    p = Path(caminho)
    if p.is_absolute():
        return p
    for cand in (base / p, RAIZ / p, Path.cwd() / p):
        if cand.exists():
            return cand.resolve()
    return (base / p).resolve()
