"""Padroniza os textos entre telas da mesma família (depois da importação do Figma).
Regra: a referência é a tela que o time ajustou por último no Figma; as outras seguem o mesmo tamanho/peso/alinhamento.
Uso: python3 scripts/figma/padroniza.py   (reescreve src/retrospectiva/figma/*.json e imprime o que mudou)"""
import json, pathlib
D = pathlib.Path("src/retrospectiva/figma")
L = {p.stem: json.loads(p.read_text()) for p in D.glob("*.json")}
log = []

def T(i, s):
    for k, e in enumerate(L[i]["elementos"]):
        if e["tipo"] == "texto" and e["s"] == s:
            return e
    raise KeyError((i, s))

def tamanho(i, s, fs=None, peso=None, ancora="esq"):
    e = T(i, s)
    antes = (e["peso"], round(e["fs"]))
    if fs and abs(e["fs"] - fs) > 0.4:
        k = fs / e["fs"]
        x, y, w, h = e["caixa"]
        top_off = e["y"] - y  # linha de base em relação ao topo da tinta
        e["ls"] = round(e["ls"] * k, 2)
        nw, nh = round(w * k), round(h * k)
        if ancora == "dir":
            e["x"] += w - nw
        # mantém a linha de base; a caixa cresce para cima
        e["caixa"] = [round(x + (w - nw if ancora == "dir" else 0)), round(e["y"] - top_off * k), nw, nh]
        e["fs"] = fs
    if peso:
        e["peso"] = peso
    log.append(f"{i} · \"{s}\": {antes[0]}/{antes[1]} → {e['peso']}/{round(e['fs'])}")
    return e

def move(i, s, dx=0, dy=0, x=None, y=None):
    e = T(i, s)
    if x is not None: dx = x - e["x"]
    if y is not None: dy = y - e["y"]
    e["x"] = round(e["x"] + dx, 1); e["y"] = round(e["y"] + dy, 1)
    e["caixa"][0] += round(dx); e["caixa"][1] += round(dy)
    if abs(dx) > 0.5 or abs(dy) > 0.5:
        log.append(f"{i} · \"{s}\": deslocado {dx:+.0f}, {dy:+.0f} px")

def seta(i):
    """caixa da seta verde (a única forma 79 px de largura)."""
    return next(e["caixa"] for e in L[i]["elementos"] if e["tipo"] == "svg" and 70 < e["caixa"][2] < 90)

# --- faixa (07, 12, 18, 31): rótulo 700/52 alinhado em x 140; número 255; complemento 500/67 a 86 px do número
tamanho("31", "Crédito consignado INSS", 52, 700)
tamanho("18", "FIDC Agibank III", 52)
move("18", "FIDC Agibank III", dx=-(T("18", "FIDC Agibank III")["caixa"][0] - T("07", "Reclame AQUI")["caixa"][0]))
n = T("18", "R$ 2,1"); w0 = n["caixa"][2]
tamanho("18", "R$ 2,1", 255)
move("18", "bilhões", dx=-(w0 - n["caixa"][2]))
num = T("12", "77%"); ref = T("07", "90%")
gap = T("07", "dos problemas")["caixa"][0] - (ref["caixa"][0] + ref["caixa"][2])
tamanho("12", "a mais de originação", 67)
tamanho("12", "bruta", 67)
centro = num["caixa"][1] + num["caixa"][3] / 2
b1 = round(centro - 612 + 601)  # mesma relação vertical da 07 (bloco centrado no número)
xc = num["caixa"][0] + num["caixa"][2] + gap
move("12", "a mais de originação", dx=xc - T("12", "a mais de originação")["caixa"][0], y=b1)
move("12", "bruta", dx=xc - T("12", "bruta")["caixa"][0], y=b1 + 69)

# --- colunas (08, 17, 22, 25): valor 99; percentual 203; rótulo 500/66 alinhado à seta, 64 px abaixo do percentual
for i in ["08"]:
    for s in ["72", "77"]:
        e = T(i, s); w0 = e["caixa"][2]; tamanho(i, s, 99); move(i, s, dx=-(e["caixa"][2] - w0) / 2)
tamanho("25", "23,6%", 203)
rotulos = {"08": ["Total NPS"], "17": ["Funding"], "22": ["Inscritos no Programa", "de Estágio"], "25": ["Pessoas reconhecidas"]}
pct = {"08": "7%", "17": "15%", "22": "25%", "25": "23,6%"}
for i, linhas in rotulos.items():
    sx = seta(i)[0]
    p = T(i, pct[i]); base_topo = p["caixa"][1] + p["caixa"][3] + 64
    for k, s in enumerate(linhas):
        e = tamanho(i, s, 66)
        alvo_topo = base_topo + k * 72
        # alinha a tinta (não a origem) à borda esquerda da seta
        move(i, s, dx=sx - e["caixa"][0], dy=(alvo_topo + (e["y"] - e["caixa"][1]) - e["y"]) if k == 0 else 0)
        if k > 0:
            move(i, s, y=T(i, linhas[0])["y"] + 72 * k)

# --- faixas em cascata (11, 21, 23, 26): título 100; anos 64; valores 186; crescimento 184
for i, (tit, v1, v2, pc) in {"11": ("Clientes ativos", "6,3", "8,3", "29%"), "21": ("eNPS", "54", "68", "26%"),
                             "23": ("Treinamentos", "176", "442", "150%"), "26": ("Promoções", "377", "557", "47%")}.items():
    tamanho(i, tit, 100); tamanho(i, v1, 186); tamanho(i, v2, 186); tamanho(i, pc, 184)

# --- número-herói em linha (38, 40): texto de apoio 500/52
tamanho("38", "Dados", 52, 500, ancora="dir")

for i, d in L.items():
    (D / f"{i}.json").write_text(json.dumps(d, ensure_ascii=False))
print("\n".join(log))
