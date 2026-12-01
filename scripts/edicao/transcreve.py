"""Transcreve um vídeo bruto palavra a palavra (verbatim, com fillers).

Saída: <edit-dir>/transcricoes/<nome>.json no formato Scribe-compatível
  {"fonte", "motor", "modelo", "idioma", "duracao",
   "words": [{"text","start","end","type":"word|spacing|audio_event","speaker_id","prob"}]}

Motores:
  whisper  (padrão)  faster-whisper local, grátis, roda em CPU. Usa um prompt
                     inicial com hesitações em pt-BR para o modelo NÃO limpar
                     os "ééé/hã/né" (o Whisper normaliza fillers por padrão).
  scribe             ElevenLabs Scribe (pago, verbatim de verdade, diarização).
                     Precisa de ELEVENLABS_API_KEY no ambiente.
  importar           Importa um JSON já pronto (Scribe, OpenAI verbose_json com
                     words, ou lista [{text,start,end}]) passado em --arquivo.

Cache: se a transcrição já existe, não transcreve de novo (use --forcar).

Uso:
  python3 scripts/edicao/transcreve.py projects/X/bruto/take01.mp4 --edit-dir projects/X/edicao
  python3 scripts/edicao/transcreve.py video.mp4 --edit-dir ... --modelo large-v3
  python3 scripts/edicao/transcreve.py video.mp4 --edit-dir ... --motor scribe --falantes 2
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import duracao, tem_audio  # noqa: E402

PROMPT_HESITACOES = (
    "Ééé, bom dia, pessoal. Hã... então, tipo, a gente, ahn, vai falar de... "
    "hum, né? É, é isso. Eh... assim, sabe?"
)

MUSICA = set("♪♫♬♩�")


def extrai_audio(video: Path, destino: Path, faixa: int) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(video), "-map", f"0:a:{faixa}", "-vn", "-ac", "1",
         "-ar", "16000", "-c:a", "pcm_s16le", str(destino)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )


def cola_simbolos(palavras: list[dict]) -> list[dict]:
    """'32' + '%' → '32%'; pontuação solta gruda na palavra anterior."""
    out: list[dict] = []
    for w in palavras:
        if out and w.get("type", "word") == "word" and all(not ch.isalnum() for ch in w["text"]):
            out[-1] = {**out[-1], "text": out[-1]["text"] + w["text"], "end": max(out[-1]["end"], w["end"])}
        else:
            out.append(w)
    return out


def com_espacos(palavras: list[dict]) -> list[dict]:
    """Insere entradas 'spacing' entre palavras (o empacotador e o detector usam os gaps)."""
    out: list[dict] = []
    for i, w in enumerate(palavras):
        if i and w["start"] > out[-1]["end"]:
            out.append({"text": " ", "start": out[-1]["end"], "end": w["start"], "type": "spacing"})
        out.append(w)
    return out


# --------------------------------------------------------------- whisper -----


def motor_whisper(audio: Path, modelo: str, idioma: str | None) -> dict:
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper não instalado: pip install -r scripts/edicao/requirements.txt")

    if idioma and modelo.endswith(".en") and idioma != "en":
        # Regra do HyperFrames: modelos .en TRADUZEM para inglês em silêncio.
        sys.exit(f"modelo {modelo} é só-inglês e traduziria o áudio em {idioma}. Use sem '.en'.")

    import wave

    import numpy as np

    # Áudio já decodificado pelo ffmpeg (16 kHz mono): não depende do PyAV,
    # cujas versões novas quebram o decodificador do faster-whisper.
    with wave.open(str(audio), "rb") as wf:
        pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    m = WhisperModel(modelo, device="auto", compute_type="int8")
    segs, info = m.transcribe(
        pcm,
        language=idioma,
        word_timestamps=True,
        initial_prompt=PROMPT_HESITACOES if (idioma or "pt").startswith("pt") else None,
        vad_filter=False,          # VAD corta justamente as hesitações
        condition_on_previous_text=False,
        beam_size=5,
    )
    palavras = []
    for s in segs:
        for w in s.words or []:
            t = (w.word or "").strip()
            if not t:
                continue
            palavras.append({"text": t, "start": round(w.start, 3), "end": round(w.end, 3),
                             "type": "word", "speaker_id": "speaker_0",
                             "prob": round(w.probability, 3)})
    return {"motor": "whisper", "modelo": modelo, "idioma": info.language,
            "words": com_espacos(cola_simbolos(palavras))}


# ---------------------------------------------------------------- scribe -----


def motor_scribe(audio: Path, idioma: str | None, falantes: int | None) -> dict:
    import requests

    chave = os.environ.get("ELEVENLABS_API_KEY")
    if not chave:
        sys.exit("ELEVENLABS_API_KEY não definida. Use --motor whisper (local) ou configure a chave.")
    dados = {"model_id": "scribe_v1", "diarize": "true", "tag_audio_events": "true",
             "timestamps_granularity": "word"}
    if idioma:
        dados["language_code"] = idioma
    if falantes:
        dados["num_speakers"] = str(falantes)
    with open(audio, "rb") as f:
        r = requests.post("https://api.elevenlabs.io/v1/speech-to-text",
                          headers={"xi-api-key": chave},
                          files={"file": (audio.name, f, "audio/wav")}, data=dados, timeout=1800)
    if r.status_code != 200:
        sys.exit(f"Scribe respondeu {r.status_code}: {r.text[:400]}")
    j = r.json()
    return {"motor": "scribe", "modelo": "scribe_v1", "idioma": j.get("language_code"),
            "words": j.get("words", [])}


# -------------------------------------------------------------- importar -----


def motor_importar(arquivo: Path) -> dict:
    j = json.loads(arquivo.read_text(encoding="utf-8"))
    if isinstance(j, list):
        bruto = j
    elif "words" in j:
        bruto = j["words"]
    elif "segments" in j:
        bruto = [w for s in j["segments"] for w in s.get("words", [])]
    else:
        sys.exit("formato não reconhecido (esperado lista de palavras, 'words' ou 'segments[].words')")
    palavras = []
    for w in bruto:
        if w.get("type") in ("spacing", "audio_event"):
            palavras.append(w)
            continue
        t = (w.get("text") or w.get("word") or "").strip()
        if t:
            palavras.append({"text": t, "start": float(w["start"]), "end": float(w["end"]),
                             "type": "word", "speaker_id": w.get("speaker_id", "speaker_0")})
    so = [w for w in palavras if w.get("type") == "word"]
    if not any(w.get("type") == "spacing" for w in palavras):
        palavras = com_espacos(so)
    return {"motor": "importado", "modelo": arquivo.name, "idioma": j.get("language") if isinstance(j, dict) else None,
            "words": palavras}


# -------------------------------------------------------- checagem (HF) ------


def checa_qualidade(t: dict) -> list[str]:
    """Checagem obrigatória do HyperFrames (transcript-handling.md), adaptada."""
    ws = [w for w in t["words"] if w.get("type") == "word"]
    avisos = []
    if not ws:
        return ["nenhuma palavra reconhecida — áudio mudo, faixa errada ou só música"]
    musica = sum(1 for w in ws if set(w["text"]) <= MUSICA)
    if musica / len(ws) > 0.2:
        avisos.append(f"{musica}/{len(ws)} tokens de música — transcrição falhou; tente --modelo medium/large-v3")
    curtas = sum(1 for w in ws if w["end"] - w["start"] < 0.05)
    if curtas / len(ws) > 0.15:
        avisos.append(f"{curtas} palavras com <50ms — timestamps pouco confiáveis nesses trechos")
    baixa = [w for w in ws if w.get("prob") is not None and w["prob"] < 0.4]
    if len(baixa) / len(ws) > 0.1:
        avisos.append(f"{len(baixa)} palavras com confiança < 0.4 — revisar o texto antes de legendar")
    return avisos


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--edit-dir", type=Path, default=None, help="padrão: <pasta do vídeo>/../edicao")
    ap.add_argument("--motor", choices=["whisper", "scribe", "importar"], default="whisper")
    ap.add_argument("--modelo", default="small", help="whisper: tiny|base|small|medium|large-v3 (nunca .en para pt)")
    ap.add_argument("--idioma", default="pt", help="ISO (pt, en, es). 'auto' para detectar")
    ap.add_argument("--falantes", type=int, default=None, help="scribe: nº de falantes (diarização)")
    ap.add_argument("--faixa-audio", type=int, default=0, help="índice da faixa de áudio (OBS: mic costuma ser 1)")
    ap.add_argument("--arquivo", type=Path, help="motor importar: JSON de origem")
    ap.add_argument("--forcar", action="store_true", help="ignora o cache e transcreve de novo")
    a = ap.parse_args()

    video = a.video.resolve()
    if not video.exists():
        sys.exit(f"vídeo não encontrado: {video}")
    edit = (a.edit_dir or video.parent.parent / "edicao").resolve()
    sufixo = "" if a.faixa_audio == 0 else f".faixa{a.faixa_audio}"
    saida = edit / "transcricoes" / f"{video.stem}{sufixo}.json"
    if saida.exists() and not a.forcar:
        print(f"cache: {saida} (use --forcar para refazer)")
        return
    idioma = None if a.idioma == "auto" else a.idioma

    t0 = time.time()
    if a.motor == "importar":
        if not a.arquivo:
            sys.exit("--motor importar precisa de --arquivo")
        t = motor_importar(a.arquivo.resolve())
    else:
        if not tem_audio(video):
            sys.exit(f"{video.name} não tem faixa de áudio")
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / "audio.wav"
            extrai_audio(video, wav, a.faixa_audio)
            print(f"transcrevendo {video.name} com {a.motor}"
                  f"{' ' + a.modelo if a.motor == 'whisper' else ''} (idioma: {a.idioma})…", flush=True)
            t = motor_whisper(wav, a.modelo, idioma) if a.motor == "whisper" else motor_scribe(wav, idioma, a.falantes)

    t = {"fonte": str(video), "duracao": round(duracao(video), 3), **t}
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(json.dumps(t, ensure_ascii=False, indent=1), encoding="utf-8")
    n = sum(1 for w in t["words"] if w.get("type") == "word")
    print(f"ok: {saida}  ({n} palavras, {time.time() - t0:.0f}s)")
    for av in checa_qualidade(t):
        print(f"  AVISO: {av}")


if __name__ == "__main__":
    main()
