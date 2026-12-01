# E1 — Ingestão e transcrição

## Objetivo
Organizar o material bruto, transcrever palavra a palavra (com hesitações) e
entender o que há no vídeo antes de propor qualquer corte.

## Pré-requisitos (uma vez por máquina)
```bash
pip install -r scripts/edicao/requirements.txt   # faster-whisper, numpy, pillow, requests
# ffmpeg + ffprobe no PATH
```
Na nuvem (Claude Code web) o download do modelo precisa dos hosts do Hugging Face
liberados no ambiente; se o download via Xet falhar, use `HF_HUB_DISABLE_XET=1`.

## Passos

1. **Projeto.** Pasta `projects/AAAA-MM_tipo/` (convenção do CLAUDE.md). O vídeo
   do usuário vai para `bruto/` sem renomear nem converter. Se já existir
   `edicao/projeto.md`, leia e resuma a última sessão numa frase antes de seguir.
2. **Inventário.** `ffprobe` em cada fonte: duração, resolução, fps, rotação,
   HDR (color_transfer), nº de faixas de áudio. Avise se a fonte for vertical
   (vai entrar com barras azul-escuro) ou tiver mais de uma faixa de áudio
   (OBS grava o mic na faixa 1: use `--faixa-audio 1`).
3. **Transcrição** (com cache):
   ```bash
   python3 scripts/edicao/transcreve.py projects/X/bruto/take01.mp4 --edit-dir projects/X/edicao --modelo small
   ```
   - Idioma padrão `pt`. **Nunca** use modelos `.en` em fala em português: eles
     traduzem para inglês sem avisar (regra do HyperFrames).
   - Modelo: `small` para rascunho/fala limpa; `medium` ou `large-v3` para
     produção, sala com eco, várias vozes ou música de fundo.
   - Motor `scribe` (ElevenLabs) é o mais fiel para fillers e gaguejos e separa
     falantes, mas é pago: só com `ELEVENLABS_API_KEY` e se o usuário quiser.
   - Já tem transcrição/legenda pronta? `--motor importar --arquivo x.json`.
4. **Checagem de qualidade (obrigatória).** Leia os AVISOS do script e abra o
   JSON: palavras sem sentido, muitos tokens de música, confiança baixa → refaça
   com modelo maior antes de seguir. Transcrição ruim vira corte e legenda ruins.
5. **Leitura.** `python3 scripts/edicao/empacota.py --edit-dir projects/X/edicao`
   → `transcricao.md`. Para várias tomadas, é aqui que se escolhe a melhor de cada trecho.
6. **Primeira impressão visual** (1 ou 2, não varrer):
   `python3 scripts/edicao/visualiza.py projects/X/bruto/take01.mp4 10 25`

## Saída para o usuário (e pare aqui)
Em linguagem simples: o que tem no material (duração, quem fala, assunto, como
começa e termina), problemas que você notou (ruído, tropeços, trechos
repetidos) e **perguntas moldadas pelo material**, por exemplo: duração-alvo,
o que é obrigatório manter, se há trechos a remover, se quer legenda, quem
aparece (nome/cargo para lower third), se há números a destacar, onde vai ser
publicado. Não use checklist fixo.

Limitação conhecida: o Whisper às vezes "limpa" repetições ("o o programa" vira
"o programa") e hesitações curtas. O `detecta.py` compensa parte disso achando
**voz sem palavra** no áudio; o que ainda escapar aparece na revisão visual.
