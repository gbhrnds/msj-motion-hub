"""Detecta o que cortar no vídeo bruto e propõe um EDL.

Lê <edit-dir>/transcricoes/*.json + o áudio da fonte e marca candidatos:

  preenchimento  hesitação vocal (ééé, hã, ahn, hum, eee…) ............ alta
  repeticao      gagueira / palavra repetida ("a a gente", "eu eu") ...... alta
  silencio       pausa longa (> --silencio-max) encurtada para --pausa .... alta
  cabeca/cauda   tempo morto antes da 1ª e depois da última palavra ...... alta
  voz_sem_texto  gap com voz mas sem palavra transcrita (o Whisper
                 costuma "limpar" o ééé e deixar só o buraco) ............ media
  falso_inicio   palavra cortada que recomeça ("pro- programa") ......... media/revisar
  marcador       muleta de discurso (tipo, né, então, assim, sabe…) ...... revisar

A proposta (edl.proposta.json) corta "alta" + "media" (ou só "alta" com
--so-alta). "revisar" nunca é cortado automaticamente: é para o agente ler
no contexto e decidir com o usuário. A regra de ouro (video-use): nunca
cortar dentro de uma palavra e sempre deixar respiro entre 30–200ms em cada
borda de corte.

Saídas em <edit-dir>/:
  analise.md          transcrição com os cortes riscados e os [?] para revisar
  analise.json        todos os candidatos com tempos e motivos
  edl.proposta.json   EDL pronto para scripts/edicao/corta.py (após aprovação)

Uso:
  python3 scripts/edicao/detecta.py --edit-dir projects/X/edicao
  python3 scripts/edicao/detecta.py --edit-dir ... --silencio-max 0.8 --pausa 0.45 --so-alta
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import (FPS_PADRAO, alongada, carrega_transcricao, colapsa, duracao,  # noqa: E402
                    normaliza, rel_raiz, so_palavras, tc)

# Hesitações puras (já colapsadas: 'ééé' -> 'é', 'hmmm' -> 'hm').
# ATENÇÃO pt-BR: "um" é artigo e "é" é verbo — por isso não estão aqui.
VOCAIS = {"ã", "ãh", "ah", "ahn", "hã", "hãn", "han", "eh", "éh", "ehm", "hum", "hm",
          "uh", "uhm", "mm", "er", "aã", "ãn", "hun", "ahm"}
MARCADORES = {"tipo", "né", "então", "assim", "sabe", "enfim", "bom", "olha", "basicamente",
              "digamos", "literalmente", "beleza", "entendeu", "entende", "tá", "ok"}
MARCADORES_DUPLOS = {("na", "verdade"), ("meio", "que"), ("vamos", "dizer"), ("quer", "dizer"),
                     ("sei", "lá"), ("de", "certa")}
DOBRAS_OK = {"que", "muito", "bem", "não", "pois", "sim", "já", "corre", "pega", "tchau", "rá"}


# ------------------------------------------------------------------ áudio ---


def carrega_rms(video: Path, janela: float = 0.02) -> tuple[np.ndarray, float]:
    """RMS em dBFS por janela de 20ms (mono 16 kHz)."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000",
                        "-f", "s16le", "-"], capture_output=True, check=True)
    pcm = np.frombuffer(p.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    n = int(16000 * janela)
    if pcm.size < n:
        return np.full(1, -120.0), janela
    usado = (pcm.size // n) * n
    rms = np.sqrt(np.mean(pcm[:usado].reshape(-1, n) ** 2, axis=1))
    return 20 * np.log10(np.maximum(rms, 1e-6)), janela


def db_trecho(rms: np.ndarray, janela: float, a: float, b: float) -> np.ndarray:
    i, j = int(a / janela), int(b / janela)
    return rms[max(0, i):max(i + 1, j)]


# --------------------------------------------------------------- detecção ---


class Detector:
    def __init__(self, palavras: list[dict], dur: float, rms: np.ndarray, janela: float, a: argparse.Namespace):
        self.w = palavras
        self.dur = dur
        self.rms, self.jan = rms, janela
        self.a = a
        self.cands: list[dict] = []
        # piso de ruído e nível de fala, para achar "voz sem texto"
        self.piso = float(np.percentile(rms, 10))
        falas = np.concatenate([db_trecho(rms, janela, w["start"], w["end"]) for w in palavras]) if palavras else rms
        self.fala = float(np.median(falas))

    # bordas seguras para remover as palavras i..j inteiras (com o silêncio em volta)
    def faixa_palavras(self, i: int, j: int, respiro: float) -> tuple[float, float]:
        pa, pb = respiro * 0.6, respiro * 0.4
        ant = self.w[i - 1]["end"] if i > 0 else None
        prox = self.w[j + 1]["start"] if j + 1 < len(self.w) else None
        ini = self.w[i]["start"] if ant is None else max(ant, min(ant + pa, self.w[i]["start"]))
        fim = self.w[j]["end"] if prox is None else min(prox, max(prox - pb, self.w[j]["end"]))
        return round(ini, 3), round(fim, 3)

    def add(self, tipo: str, conf: str, i: int | None, j: int | None, corte: tuple[float, float] | None,
            motivo: str, texto: str = "") -> None:
        if corte and corte[1] - corte[0] < 0.04:
            return
        self.cands.append({"tipo": tipo, "confianca": conf, "palavras": [i, j] if i is not None else None,
                           "texto": texto, "corte": list(corte) if corte else None, "motivo": motivo})

    def roda(self) -> list[dict]:
        w, a = self.w, self.a
        n = len(w)
        if not n:
            return []
        ja = set()
        for i, p in enumerate(w):
            c, txt = colapsa(p["text"]), p["text"]
            d = p["end"] - p["start"]
            gap_a = p["start"] - w[i - 1]["end"] if i else 9
            gap_d = w[i + 1]["start"] - p["end"] if i + 1 < n else 9
            if c in VOCAIS or (alongada(txt) and len(c) <= 2 and not c.isdigit()):
                self.add("preenchimento", "alta", i, i, self.faixa_palavras(i, i, a.respiro),
                         f"hesitação vocal '{txt}' ({d:.2f}s)", txt)
                ja.add(i)
            elif c == "é" and (d >= 0.4 or (gap_a >= 0.25 and gap_d >= 0.25)):
                # "é" é verbo: só vira filler se alongado ou isolado entre pausas
                self.add("preenchimento", "media", i, i, self.faixa_palavras(i, i, a.respiro),
                         f"'é' isolado/alongado ({d:.2f}s, pausas {gap_a:.2f}/{gap_d:.2f}s) — confira se não é verbo", txt)
                ja.add(i)
            elif c in MARCADORES and not (c == "bom" and i + 1 < n and normaliza(w[i + 1]["text"]) in ("dia", "tarde", "noite", "trabalho")):
                self.add("marcador", "revisar", i, i, self.faixa_palavras(i, i, a.respiro),
                         f"muleta de discurso '{txt}' — cortar só se não fizer falta ao sentido", txt)
            if i + 1 < n:
                n1, n2 = normaliza(txt), normaliza(w[i + 1]["text"])
                if (n1, n2) in MARCADORES_DUPLOS:
                    self.add("marcador", "revisar", i, i + 1, self.faixa_palavras(i, i + 1, a.respiro),
                             f"muleta '{n1} {n2}'", f"{txt} {w[i + 1]['text']}")
                if n1 and n1 == n2 and not n1.isdigit() and n1 not in DOBRAS_OK and gap_d < 0.8 and i not in ja:
                    self.add("repeticao", "alta", i, i, self.faixa_palavras(i, i, a.respiro),
                             f"palavra repetida '{txt} {w[i + 1]['text']}' — mantém a 2ª", txt)
                    ja.add(i)
                elif (txt.endswith("-") or (2 <= len(n1) <= 4 and n2.startswith(n1) and n1 != n2 and gap_d < 0.5)) \
                        and i not in ja:
                    self.add("falso_inicio", "media" if txt.endswith("-") else "revisar", i, i,
                             self.faixa_palavras(i, i, a.respiro),
                             f"falso início '{txt}' → '{w[i + 1]['text']}'", txt)

        # silêncios e voz sem texto (gaps entre palavras)
        for i in range(n - 1):
            g0, g1 = w[i]["end"], w[i + 1]["start"]
            gap = g1 - g0
            if gap < 0.3 or i in ja or (i + 1) in ja:
                continue
            miolo = db_trecho(self.rms, self.jan, g0 + 0.06, g1 - 0.06)
            limiar = self.piso + max(12.0, 0.45 * (self.fala - self.piso))
            voz = miolo.size >= 5 and float(np.mean(miolo > limiar)) >= 0.45
            if voz:
                pa, pb = a.respiro * 0.6, a.respiro * 0.4
                self.add("voz_sem_texto", "media", None, None, (round(g0 + pa, 3), round(g1 - pb, 3)),
                         f"{gap:.2f}s com voz mas sem palavra entre '{w[i]['text']}' e '{w[i + 1]['text']}' "
                         "(provável ééé que o Whisper não escreveu)")
            elif gap > a.silencio_max:
                pa, pb = a.pausa * 0.6, a.pausa * 0.4
                self.add("silencio", "alta", None, None, (round(g0 + pa, 3), round(g1 - pb, 3)),
                         f"pausa de {gap:.2f}s encurtada para {a.pausa:.2f}s")

        # cabeça e cauda
        if w[0]["start"] > a.cabeca + 0.05:
            self.add("cabeca", "alta", None, None, (0.0, round(w[0]["start"] - a.cabeca, 3)),
                     f"{w[0]['start']:.2f}s antes da primeira palavra")
        if self.dur - w[-1]["end"] > a.cauda + 0.05:
            self.add("cauda", "alta", None, None, (round(w[-1]["end"] + a.cauda, 3), round(self.dur, 3)),
                     f"{self.dur - w[-1]['end']:.2f}s depois da última palavra")
        self.cands.sort(key=lambda c: (c["corte"] or [0])[0])
        for k, c in enumerate(self.cands):
            c["id"] = f"c{k:03d}"
        return self.cands


def mantidos(cortes: list[tuple[float, float]], dur: float, palavras: list[dict]) -> list[tuple[float, float]]:
    cortes = sorted(cortes)
    juntos: list[list[float]] = []
    for a, b in cortes:
        if juntos and a <= juntos[-1][1] + 0.02:
            juntos[-1][1] = max(juntos[-1][1], b)
        else:
            juntos.append([a, b])
    out, cur = [], 0.0
    for a, b in juntos:
        if a > cur:
            out.append((cur, a))
        cur = max(cur, b)
    if cur < dur:
        out.append((cur, dur))
    # descarta sobras sem fala com menos de 0,15s (ficariam como "piscadas")
    def tem_fala(a: float, b: float) -> bool:
        return any(p["start"] < b and p["end"] > a for p in palavras)
    return [(round(a, 3), round(b, 3)) for a, b in out if b - a >= 0.15 or tem_fala(a, b)]


def analise_md(nome: str, palavras: list[dict], cands: list[dict], cortar: set[str]) -> list[str]:
    marca: dict[int, str] = {}
    for c in cands:
        if c["palavras"] is None:
            continue
        i, j = c["palavras"]
        for k in range(i, j + 1):
            marca[k] = "corta" if c["id"] in cortar else ("revisar" if c["confianca"] == "revisar" else marca.get(k, ""))
    gaps = {}
    for c in cands:
        if c["palavras"] is None and c["tipo"] in ("silencio", "voz_sem_texto"):
            gaps[c["corte"][0]] = c
    linhas, atual, ini = [], [], None
    for k, p in enumerate(palavras):
        if ini is None:
            ini = p["start"]
        t = p["text"]
        if marca.get(k) == "corta":
            t = f"~~{t}~~"
        elif marca.get(k) == "revisar":
            t = f"[?{t}]"
        atual.append(t)
        prox = palavras[k + 1] if k + 1 < len(palavras) else None
        g = [c for a, c in gaps.items() if prox and p["end"] <= a <= prox["start"]]
        for c in g:
            atual.append("⟨voz?⟩" if c["tipo"] == "voz_sem_texto" else f"⟨{prox['start'] - p['end']:.1f}s⟩")
        if prox is None or prox["start"] - p["end"] >= 0.5 or t.rstrip("~").endswith((".", "?", "!")):
            linhas.append(f"  [{ini:07.2f}-{p['end']:07.2f}] {' '.join(atual)}")
            atual, ini = [], None
    return [f"## {nome}", *linhas, ""]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--edit-dir", type=Path, required=True)
    ap.add_argument("--fonte", action="append", help="nome(s) da transcrição (sem .json); padrão: todas")
    ap.add_argument("--respiro", type=float, default=0.25,
                    help="pausa que sobra onde um filler/repetição foi cortado (s). Padrão 0,25")
    ap.add_argument("--silencio-max", type=float, default=0.7, help="pausas maiores que isso são encurtadas")
    ap.add_argument("--pausa", type=float, default=0.4, help="duração final de uma pausa longa encurtada")
    ap.add_argument("--cabeca", type=float, default=0.3, help="respiro antes da 1ª palavra")
    ap.add_argument("--cauda", type=float, default=0.6, help="respiro depois da última palavra")
    ap.add_argument("--so-alta", action="store_true", help="a proposta corta só confiança alta")
    a = ap.parse_args()

    edit = a.edit_dir.resolve()
    arquivos = sorted((edit / "transcricoes").glob("*.json"))
    if a.fonte:
        arquivos = [p for p in arquivos if p.stem in a.fonte]
    if not arquivos:
        sys.exit("nenhuma transcrição encontrada — rode transcreve.py antes")

    edl = {"version": 1, "fps": FPS_PADRAO, "sources": {}, "ranges": [], "grade": None,
           "gerado_por": "detecta.py (proposta — revisar antes de cortar)"}
    md = ["# Análise de cortes", "",
          "Legenda: ~~palavra~~ = cortada na proposta · [?palavra] = revisar no contexto · "
          "⟨voz?⟩ = voz sem palavra transcrita (cortada) · ⟨1.2s⟩ = pausa encurtada", ""]
    todos: dict[str, list[dict]] = {}
    tot_orig = tot_final = 0.0
    for arq in arquivos:
        t = carrega_transcricao(arq)
        video = Path(t["fonte"])
        if not video.exists():
            sys.exit(f"fonte da transcrição não encontrada: {video}")
        palavras = so_palavras(t)
        dur = t.get("duracao") or duracao(video)
        rms, jan = carrega_rms(video)
        cands = Detector(palavras, dur, rms, jan, a).roda()
        aceitas = {"alta"} if a.so_alta else {"alta", "media"}
        cortar = {c["id"] for c in cands if c["confianca"] in aceitas and c["corte"]}
        faixas = mantidos([tuple(c["corte"]) for c in cands if c["id"] in cortar], dur, palavras)
        edl["sources"][arq.stem] = rel_raiz(video)
        for x, y in faixas:
            txt = " ".join(p["text"] for p in palavras if p["start"] >= x and p["end"] <= y)
            edl["ranges"].append({"source": arq.stem, "start": x, "end": y,
                                  "quote": (txt[:80] + "…") if len(txt) > 80 else txt})
        for c in cands:
            c["cortado_na_proposta"] = c["id"] in cortar
        todos[arq.stem] = cands
        final = sum(y - x for x, y in faixas)
        tot_orig += dur
        tot_final += final
        cont: dict[str, int] = {}
        for c in cands:
            if c["id"] in cortar:
                cont[c["tipo"]] = cont.get(c["tipo"], 0) + 1
        rev = sum(1 for c in cands if c["confianca"] == "revisar")
        resumo = ", ".join(f"{v} {k}" for k, v in sorted(cont.items())) or "nada"
        md += [f"**{arq.stem}**: {tc(dur)} → {tc(final)} (−{dur - final:.1f}s). Cortes: {resumo}. "
               f"Para revisar: {rev}.", ""]
        md += analise_md(arq.stem, palavras, cands, cortar)
        md += ["### Candidatos", "", "| id | tipo | conf. | corte (s) | cortado | motivo |", "|---|---|---|---|---|---|"]
        for c in cands:
            ct = f"{c['corte'][0]:.2f}–{c['corte'][1]:.2f}" if c["corte"] else "—"
            md.append(f"| {c['id']} | {c['tipo']} | {c['confianca']} | {ct} | {'sim' if c['id'] in cortar else 'não'} "
                      f"| {c['motivo']} |")
        md.append("")

    edl["total_duration_s"] = round(tot_final, 3)
    (edit / "edl.proposta.json").write_text(json.dumps(edl, ensure_ascii=False, indent=2), encoding="utf-8")
    (edit / "analise.json").write_text(json.dumps(todos, ensure_ascii=False, indent=1), encoding="utf-8")
    (edit / "analise.md").write_text("\n".join(md), encoding="utf-8")
    print(f"ok: {edit / 'analise.md'}")
    print(f"    {edit / 'edl.proposta.json'}  ({len(edl['ranges'])} trechos, {tc(tot_orig)} → {tc(tot_final)})")


if __name__ == "__main__":
    main()
