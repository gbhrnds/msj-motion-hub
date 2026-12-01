# E2 — Decupagem e cortes

## Objetivo
Decidir o que sai (fillers, gaguejos, falsos inícios, pausas longas, tomadas
ruins) e gerar `base.mp4`: o vídeo cortado, com áudio, pronto para receber
motion graphics.

## 1. Proposta automática
```bash
python3 scripts/edicao/detecta.py --edit-dir projects/X/edicao
```
Gera `analise.md` (transcrição com ~~cortes~~ e [?revisar]), `analise.json` e
`edl.proposta.json`. O que o detector faz:

| tipo | exemplo | confiança | entra na proposta? |
|---|---|---|---|
| preenchimento | ééé, hã, ahn, hum, eee | alta | sim |
| preenchimento | "é" isolado entre pausas | media | sim, **confira se não é o verbo** |
| repeticao | "eu eu", "a a gente" | alta | sim (mantém a 2ª) |
| silencio | pausa > 0,7s → vira 0,4s | alta | sim |
| cabeca/cauda | tempo morto no início/fim | alta | sim |
| voz_sem_texto | ééé que o Whisper não escreveu | media | sim, conferir no filmstrip |
| falso_inicio | "pro- programa" | media/revisar | só com hífen |
| marcador | tipo, né, então, assim, sabe… | revisar | **nunca automático** |

Ajustes de ritmo: `--respiro` (o que sobra onde saiu um filler, padrão 0,25s),
`--silencio-max` e `--pausa`. Ritmo de rede social: `--pausa 0.25 --silencio-max 0.5`.
Mensagem institucional/liderança: mantenha o padrão ou mais solto (`--pausa 0.5`).

## 2. Revisão do agente (antes de falar com o usuário)
- Leia `analise.md` inteiro. Para cada `[?marcador]`: corte só se a frase
  continuar correta e natural sem ele ("então" que liga ideias fica; "então…
  então" de hesitação sai).
- `media` duvidoso → `visualiza.py <fonte> <ini-1> <fim+1>` e decida olhando a
  forma de onda e o rosto (corte no meio de um gesto/piscada aparece).
- Tomadas múltiplas: monte o EDL escolhendo a melhor tomada de cada trecho, na
  ordem da narrativa (não na ordem dos arquivos).
- Preservar picos: risada, ênfase, pausa dramática intencional **ficam**.
- Corte é áudio E imagem: um corte limpo no som pode dar pulo de imagem
  (jump cut). Em fala única com câmera fixa, jump cut é aceitável; se o usuário
  não quiser, a saída é cobrir o corte com um gráfico (E3) ou cortar menos.

## 3. Estratégia para o usuário (e ESPERE a confirmação)
4–8 frases: o que vai sair (com números: "12 hesitações, 3 repetições, 9
pausas longas"), o que você decidiu manter e por quê, os casos duvidosos
(cite o trecho), duração antes → depois. **Nunca corte antes do "ok".**

## 4. Aplicar
Copie a proposta revisada para `edl.json` (o único arquivo que corta):
```bash
python3 scripts/edicao/corta.py projects/X/edicao/edl.json --rascunho   # opcional: 540p rápido
python3 scripts/edicao/corta.py projects/X/edicao/edl.json
```
O EDL aceita `"grade": "nenhum|sutil|neutro|quente"` ou um filtro ffmpeg cru;
padrão sem correção de cor. Só corrija cor se o usuário pedir ou se houver um
problema claro (escuro, cor puxada): olhe um frame, ajuste uma coisa, olhe de novo.

Formato do EDL (compatível com o video-use):
```json
{"version": 1, "fps": "24000/1001",
 "sources": {"take01": "projects/X/bruto/take01.mp4"},
 "ranges": [{"source": "take01", "start": 2.42, "end": 6.85, "quote": "…", "reason": "…"}],
 "grade": null}
```

## 5. Conferir
```bash
python3 scripts/edicao/visualiza.py --cortes projects/X/edicao
```
Um PNG por corte (±1,5s). Procure: pico na forma de onda na borda (estalo),
palavra engolida, respiração cortada pela metade, pulo de imagem feio. Os
avisos "corta DENTRO de" do `corta.py` são erro: corrija o EDL.

Registre em `edicao/projeto.md`: estratégia, decisões e o porquê das não óbvias.
