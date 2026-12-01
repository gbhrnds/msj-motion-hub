"""Monta as props da composição Remotion `EdicaoVideo` a partir de:
  <edit-dir>/timeline_saida.json  (gerado por corta.py)
  <edit-dir>/graficos.json        (plano de motion graphics, escrito pelo agente
                                   e aprovado pelo usuário — ver agents/edicao/E3)

Os gráficos podem ser ancorados na FALA em vez de segundos fixos, então
sobrevivem a um recorte novo:  "em": {"texto": "trinta e dois por cento",
"antecipar": 0.4}  → o gráfico começa 0,4s antes da frase ser dita (regra do
video-use: o "payoff" visual cai junto com a palavra falada).

Valida: tempo dentro do vídeo, nada sobreposto na mesma zona, cartela
(tela cheia) não divide tela com outro gráfico, fundos/cores do Brandbook.

Uso:
  python3 scripts/edicao/monta_props.py --edit-dir projects/X/edicao
  → <edit-dir>/props.json
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import normaliza, tc  # noqa: E402

FUNDOS = {"azul", "azulMedio", "azulEscuro", "branco", "cinzaClaro"}  # CLAUDE.md
ZONA = {"lowerThird": "inferior-esquerda", "destaque": "lateral", "topicos": "lateral",
        "cartela": "tela-cheia"}
DURACAO_PADRAO = {"lowerThird": 5.0, "destaque": 5.0, "topicos": 8.0, "cartela": 3.5}
erros: list[str] = []


def acha_texto(palavras: list[dict], texto: str, ocorrencia: int = 1) -> tuple[float, float] | None:
    alvo = [normaliza(t) for t in texto.split() if normaliza(t)]
    norm = [normaliza(p["text"]) for p in palavras]
    vistos = 0
    for i in range(len(norm) - len(alvo) + 1):
        if norm[i:i + len(alvo)] == alvo:
            vistos += 1
            if vistos == ocorrencia:
                return palavras[i]["start"], palavras[i + len(alvo) - 1]["end"]
    return None


def resolve_em(em: dict | float | int | None, palavras: list[dict], rotulo: str) -> float | None:
    if em is None:
        erros.append(f"{rotulo}: falta 'em' (quando entra)")
        return None
    if isinstance(em, (int, float)):
        return float(em)
    if "segundo" in em:
        return float(em["segundo"])
    if "texto" in em:
        achado = acha_texto(palavras, em["texto"], int(em.get("ocorrencia", 1)))
        if not achado:
            erros.append(f"{rotulo}: frase '{em['texto']}' não encontrada na fala cortada")
            return None
        t = achado[1] if em.get("posicao") == "fim" else achado[0]
        return max(0.0, t - float(em.get("antecipar", 0.0)))
    erros.append(f"{rotulo}: 'em' precisa de 'segundo' ou 'texto'")
    return None


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--edit-dir", type=Path, required=True)
    a = ap.parse_args()
    edit = a.edit_dir.resolve()
    tl = json.loads((edit / "timeline_saida.json").read_text(encoding="utf-8"))
    plano_p = edit / "graficos.json"
    plano = json.loads(plano_p.read_text(encoding="utf-8")) if plano_p.exists() else {}
    pal, dur = tl["palavras"], tl["duracao"]

    graficos = []
    for k, g in enumerate(plano.get("graficos", [])):
        tipo = g.get("tipo")
        rot = f"gráfico {k} ({tipo})"
        if tipo not in ZONA:
            erros.append(f"{rot}: tipo desconhecido; use {', '.join(ZONA)}")
            continue
        ini = resolve_em(g.get("em"), pal, rot)
        if ini is None:
            continue
        d = float(g.get("duracao", DURACAO_PADRAO[tipo]))
        if ini + d > dur + 0.01:
            erros.append(f"{rot}: termina em {ini + d:.2f}s, depois do fim do vídeo ({dur:.2f}s)")
        if g.get("fundo") and g["fundo"] not in FUNDOS:
            erros.append(f"{rot}: fundo '{g['fundo']}' fora do Brandbook ({', '.join(sorted(FUNDOS))})")
        itens = []
        for j, it in enumerate(g.get("itens", [])):
            t_it = resolve_em(it.get("em"), pal, f"{rot} item {j}") if it.get("em") is not None else None
            itens.append({"texto": it["texto"] if isinstance(it, dict) else it,
                          "inicio": round(t_it - ini, 3) if t_it is not None else None})
        out = {k2: v for k2, v in g.items() if k2 not in ("em", "itens")}
        out.update({"id": f"g{k:02d}", "inicio": round(ini, 3), "duracao": round(d, 3), "zona": ZONA[tipo]})
        if itens:
            out["itens"] = itens
        graficos.append(out)

    graficos.sort(key=lambda g: g["inicio"])
    for i, g in enumerate(graficos):
        for h in graficos[i + 1:]:
            if h["inicio"] >= g["inicio"] + g["duracao"]:
                break
            if g["zona"] == h["zona"] or "tela-cheia" in (g["zona"], h["zona"]):
                erros.append(f"{g['id']} ({g['tipo']}) e {h['id']} ({h['tipo']}) se sobrepõem em "
                             f"{tc(h['inicio'])} na zona {g['zona']}/{h['zona']}")

    if erros:
        print("ERROS no graficos.json:")
        for e in erros:
            print(f"  - {e}")
        sys.exit(1)

    props = {
        "video": tl["video"],
        "duracao": dur,
        "palavras": [{"text": p["text"], "start": p["start"], "end": p["end"]} for p in pal],
        "legendas": {"ativo": True, "palavraAtiva": False, "maxPalavras": 6, **plano.get("legendas", {})},
        "logo": {"ativo": False, "versao": "negativa", **plano.get("logo", {})},
        "graficos": graficos,
    }
    (edit / "props.json").write_text(json.dumps(props, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"ok: {edit / 'props.json'}  ({len(graficos)} gráfico(s), {tc(dur)})")
    for g in graficos:
        print(f"  {g['id']} {tc(g['inicio'])} +{g['duracao']:.1f}s  {g['tipo']:<11} "
              f"{g.get('titulo') or g.get('nome') or g.get('valor') or g.get('texto') or ''}")


if __name__ == "__main__":
    main()
