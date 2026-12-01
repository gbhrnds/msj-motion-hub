# E4 — Render, finalização e QA

## Render (só depois dos stills aprovados)
```bash
npx remotion render src/index.ts EdicaoVideo projects/X/render/_remotion.mp4 \
  --props=projects/X/edicao/props.json --codec=h264 --crf=16
python3 scripts/edicao/finaliza.py projects/X/render/_remotion.mp4 -o projects/X/render/MSJ_AAAA-MM_tipo_vN.mp4
```
- **Sem `--muted`**: aqui a fala é o conteúdo (diferente da vinheta MSJ).
- `finaliza.py`: loudnorm em duas passadas, padrão **-16 LUFS / -1 dBTP**
  (fala para comunicação interna/streaming). Para redes sociais: `--lufs -14`.
  Recusa sobrescrever versão existente: incremente o `vN`.
- Licença Remotion: se houver `REMOTION_PRIVATE_LICENSE_KEY`, passe `--license-key`.

## Autoavaliação (antes de mostrar ao usuário)
1. `python3 scripts/edicao/visualiza.py --cortes projects/X/edicao --video projects/X/render/MSJ_..._vN.mp4`
   e abra cada PNG: corte sem salto/flash, sem pico de áudio na borda,
   legenda não coberta, gráfico com os quadros certos.
2. Amostre início, fim e 2–3 pontos no meio (`npx remotion still` ou ffmpeg):
   legenda legível, gráfico fora do rosto, cor consistente entre trechos.
3. `ffprobe`: 1920x1080, `24000/1001`, 1 stream de vídeo + 1 de áudio, duração
   ≈ `timeline_saida.json.duracao` (o áudio pode sobrar ~0,1s de silêncio: ok).
4. Áudio: o `finaliza.py` reporta loudness integrada e pico. Você não escuta:
   diga isso ao usuário e reporte os números.
5. Checagem de marca (agente 04, só o que se aplica): cores, contraste, logo
   sem distorção, cantos, quebra de linha, safe area.

Se algo falhar: corrigir → renderizar → reavaliar. **No máximo 3 passadas**;
se ainda houver problema, entregue avisando o que ficou pendente.

## Entrega
Caminho do mp4, duração antes → depois, o que foi cortado (contagem por tipo),
gráficos usados, loudness/pico, resultado do ffprobe e pendências. Acrescente
a sessão em `edicao/projeto.md`:
```markdown
## Sessão N — AAAA-MM-DD
**Estratégia:** …
**Decisões:** cortes, gráficos, grade e por quê
**Pendências:** …
```

## Iterar
Pedido do usuário em linguagem natural ("tira a parte do X", "deixa o 32%
maior", "mais rápido") → ajusta `edl.json` ou `graficos.json` → `corta.py`
(se mudou corte) → `monta_props.py` → stills → render `vN+1`. Nunca
transcrever de novo: as transcrições estão em cache.

Arquivos grandes (`bruto/`, `base.mp4`, `segmentos/`, renders) ficam **fora do
git** (ver `.gitignore`); entregue-os fora do repositório.
