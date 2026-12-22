"""Bloco 05 (IA) · rodada VS06: gera os layouts P02-36 (2 mil agentes), P02-38 (Databricks via Genie), P02-41 (Cybersegurança)
e P02-42 (Projeto Themis) no mesmo formato dos layouts do Illustrator (src/retrospectiva/figma-p02/*.json).
Padrão do bloco: fundo alternando azul Agibank / cinza claro, linhas centralizadas, texto fino com destaques em negrito
(verde no azul), número protagonista grande (fs ≥ 150, conta e entra com mola). Larguras medidas na Agibank Sans."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from mede import mede
OUT = pathlib.Path(__file__).resolve().parents[2] / "src/retrospectiva/figma-p02"
AZUL, VERDE, BRANCO, CINZA = "#0064f5", "#77df40", "#ffffff", "#f3f3f3"
fundo = lambda c: {"tipo": "svg", "nome": "fundo", "markup": f'<rect width="1920" height="1080" fill="{c}"></rect>', "caixa": [0, 0, 1920, 1080]}

def linhas(specs):
    """specs: [(cx, baseline, [(s, fs, peso, cor), ...]), ...] → elementos de texto centralizados em cx."""
    ws = mede([[s, fs, p] for _, _, runs in specs for (s, fs, p, c) in runs])
    els, k = [], 0
    for cx, y, runs in specs:
        larg = ws[k:k + len(runs)]; k += len(runs)
        x = cx - sum(larg) / 2
        for (s, fs, p, c), w in zip(runs, larg):
            els.append({"tipo": "texto", "s": s, "peso": p, "fs": fs, "ls": 0, "cor": c, "x": round(x, 1), "y": y,
                        "caixa": [round(x), round(y - 0.953 * fs), round(w), round(1.197 * fs)]})
            x += w
    return els

def salva(id_, els):
    (OUT / f"P02-{id_}.json").write_text(json.dumps({"id": f"P02-{id_}", "defs": "", "elementos": els}, ensure_ascii=False, indent=1))
    print("ok", id_)

# 36 · + de 2 mil agentes no PerguntAI e Databricks (azul)
salva("36", [fundo(AZUL)] + linhas([
    (960, 543, [("+ de ", 86, 500, BRANCO), ("2 mil", 202, 800, VERDE), (" agentes", 86, 500, BRANCO)]),
    (960, 668, [("no ", 64, 300, BRANCO), ("PerguntAI", 72, 700, VERDE), (" e ", 64, 300, BRANCO), ("Databricks", 72, 700, VERDE)]),
]))
# 38 · Dados 100% centralizados e conversacionais no Databricks via Genie (azul; mesmo desenho, + 3ª linha)
salva("38", [fundo(AZUL)] + linhas([
    (960, 473.4, [("Dados ", 76, 300, BRANCO), ("100%", 85, 700, VERDE), (" centralizados", 76, 300, BRANCO)]),
    (960, 571.9, [("e conversacionais no ", 60.3, 300, BRANCO), ("Databricks", 70.9, 700, VERDE)]),
    (960, 670, [("via ", 60.3, 300, BRANCO), ("Genie", 70.9, 700, VERDE)]),
]))
# 41 · Cybersegurança: dois números na mesma tela, divididos por um fio (cinza)
salva("41", [fundo(CINZA)] + linhas([
    (960, 329, [("Cybersegurança", 70, 700, AZUL)]),
    (520, 629, [("+ de ", 70, 500, AZUL), ("450", 190, 800, AZUL), (" mil", 90, 500, AZUL)]),
    (520, 719, [("eventos detectados", 52, 500, AZUL)]),
    (520, 789, [("com ", 52, 500, AZUL), ("26 agentes", 52, 700, AZUL)]),
    (1400, 629, [("99,2%", 190, 800, AZUL)]),
    (1400, 719, [("das tentativas de intrusão", 52, 500, AZUL)]),
    (1400, 789, [("bloqueadas com ", 52, 500, AZUL), ("IA", 52, 700, AZUL)]),
]) + [{"tipo": "svg", "nome": "divisor", "markup": f'<rect x="958" y="480" width="4" height="330" rx="2" fill="{AZUL}"></rect>', "caixa": [958, 480, 4, 330]}])
# 42 · Projeto Themis (azul)
salva("42", [fundo(AZUL)] + linhas([
    (960, 330, [("Projeto Themis", 64, 700, BRANCO)]),
    (960, 450, [("Entrega de defesas jurídicas", 76, 300, BRANCO)]),
    (960, 670, [("92x", 230, 800, VERDE), (" mais rápida", 86, 500, BRANCO)]),
    (960, 780, [("De ", 56, 500, BRANCO), ("5 dias", 56, 700, BRANCO), (" para ", 56, 500, BRANCO), ("26 minutos", 56, 700, BRANCO)]),
]))
