# scripts/edicao — estúdio de edição de vídeo bruto

Ferramentas de linha de comando do pipeline descrito em `agents/edicao/`.

| Script | Faz | Saída |
|---|---|---|
| `transcreve.py` | transcrição palavra a palavra com hesitações (faster-whisper local, ElevenLabs Scribe ou importação) | `edicao/transcricoes/<fonte>.json` |
| `empacota.py` | frases com `[início-fim]` para leitura | `edicao/transcricao.md` |
| `detecta.py` | fillers, repetições, pausas, voz sem texto, muletas → proposta de corte | `analise.md`, `analise.json`, `edl.proposta.json` |
| `corta.py` | aplica o EDL (extração por segmento + fades 30ms + concat sem perda), 1920x1080 @ 23,976 | `base.mp4`, `timeline_saida.json`, `legendas.srt` |
| `visualiza.py` | filmstrip + forma de onda de um trecho; `--cortes` gera um PNG por corte | `edicao/verificacao/*.png` |
| `monta_props.py` | `graficos.json` + timeline → props da composição `EdicaoVideo` (com validação) | `edicao/props.json` |
| `finaliza.py` | loudnorm em duas passadas (-16 LUFS padrão) + ffprobe | `render/MSJ_..._vN.mp4` |

Instalação: `pip install -r scripts/edicao/requirements.txt` (+ ffmpeg).

## Créditos e adaptações

**browser-use/video-use** (MIT, Copyright (c) 2026 Browser Use) — princípios e
regras de produção (transcrição verbatim como fonte da verdade, nunca cortar
dentro de palavra, padding 30–200ms, fades de 30ms, extração por segmento +
concat `-c copy`, legenda por último, offsets no tempo de saída, autoavaliação,
memória `project.md`) e código derivado de `helpers/timeline_view.py`
(→ `visualiza.py`), `helpers/render.py` (→ `corta.py`, `finaliza.py`) e
`helpers/pack_transcripts.py` (→ `empacota.py`). Mudanças: pt-BR, saída fixa
1920x1080 @ 24000/1001 com barras azul-escuro em vez de escalar só a largura,
legenda queimada no Remotion (Agibank Sans) em vez do filtro `subtitles` do
ffmpeg, loudness padrão -16 LUFS, Whisper local como motor padrão.

**heygen-com/hyperframes** (Apache-2.0) — da skill `media-use`: lista de cortes
compilada a partir da transcrição (fillers/silêncio/faixas → trechos mantidos),
checagem obrigatória de qualidade da transcrição, regra "modelo `.en` traduz",
escolha de modelo por tipo de áudio; da referência de legendas: agrupamento por
tom (corporativo 3–5 palavras), quebra em pausas, um grupo visível por vez,
saída garantida de cada grupo. O motor HTML/GSAP do HyperFrames não é usado:
o render continua no Remotion (regra do CLAUDE.md).

Novo no hub: detecção de fillers em pt-BR (com as armadilhas "é" verbo e "um"
artigo), "voz sem texto" (gap com energia de voz onde o Whisper apagou o ééé),
gráficos ancorados em frases faladas, componentes de marca Agibank.
