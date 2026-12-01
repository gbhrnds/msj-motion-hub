# Estúdio de Edição — visão geral

Pipeline para editar **vídeo bruto com fala** (depoimento, mensagem de
liderança, entrevista, cobertura de evento): o usuário manda o arquivo, o
agente transcreve, propõe os cortes (fillers, gaguejos, pausas), aplica depois
de aprovado, adiciona motion graphics da marca e renderiza o mp4.

Origem das ideias (créditos e o que foi adaptado em `scripts/edicao/README.md`):
- **video-use** (browser-use): transcrição palavra a palavra como fonte da
  verdade, EDL, regras de corte, extração por segmento + concat sem perda,
  autoavaliação com filmstrip + forma de onda, memória de projeto.
- **HyperFrames** (HeyGen): lista de cortes a partir da transcrição
  (fillers/silêncio), checagem de qualidade da transcrição, regra de idioma do
  Whisper, estilo e agrupamento de legendas, gráficos ancorados na fala.

O motor de motion continua sendo o **Remotion** (regra do CLAUDE.md). O
HyperFrames (HTML + GSAP) não é usado para render: dele vieram as práticas,
não o motor.

## Diferenças em relação à vinheta MSJ

| | Vinheta MSJ (agentes 01–06) | Estúdio de edição (E1–E4) |
|---|---|---|
| Entrada | redação (.docx/.md) | vídeo bruto com fala |
| Áudio | **mudo** | **mantém a fala** (exceção aprovada: ver CLAUDE.md) |
| Formato | 1920x1080, 23,976 fps, mp4 | igual: 1920x1080, 23,976 fps, mp4 H.264 + AAC |
| Copy | 100% da redação | 100% da fala: legenda = transcrição revisada, nunca reescrita |
| Validação visual | storyboard estático (PNG + PDF) | stills dos gráficos + filmstrips dos cortes |

## Etapas (o usuário aciona uma por vez)

| Etapa | Arquivo | Para no fim e espera aprovação? |
|---|---|---|
| E1 Ingestão e transcrição | `E1-ingestao-transcricao.md` | sim: confirma o entendimento do material |
| E2 Decupagem e cortes | `E2-decupagem-cortes.md` | **sim: nunca corta sem aprovar a estratégia** |
| E3 Motion graphics | `E3-motion-graphics.md` | sim: aprova os stills antes do render |
| E4 Render e QA | `E4-render-qa.md` | entrega |

## Estrutura de pastas

```
projects/AAAA-MM_tipo/
├── bruto/                  ← arquivos originais do usuário (NUNCA alterar; fora do git)
├── edicao/
│   ├── projeto.md          ← memória: decisões de cada sessão (sempre ler ao começar)
│   ├── transcricoes/*.json ← cache por fonte (nunca transcrever de novo)
│   ├── transcricao.md      ← frases com [início-fim] (visão de leitura)
│   ├── analise.md/.json    ← candidatos a corte
│   ├── edl.proposta.json   ← proposta automática
│   ├── edl.json            ← EDL APROVADO (o único que corta)
│   ├── base.mp4            ← vídeo cortado com áudio (fora do git)
│   ├── timeline_saida.json ← palavras no tempo do vídeo cortado
│   ├── legendas.srt        ← legenda no tempo de saída
│   ├── graficos.json       ← plano de motion graphics aprovado
│   ├── props.json          ← props da composição EdicaoVideo
│   └── verificacao/        ← stills e filmstrips de QA
└── render/MSJ_AAAA-MM_tipo_vN.mp4
```

## Regras duras (correção de produção, não gosto)

1. Nunca cortar dentro de uma palavra; toda borda de corte tem respiro de 30–200ms.
2. Fade de 30ms no áudio em toda borda (o `corta.py` faz).
3. Extração por segmento → concat sem perda; gráficos entram depois, no Remotion.
4. Legenda é a ÚLTIMA camada (nada a cobre). Nunca legenda sobre cartela de tela cheia.
5. Transcrição em cache: nunca transcrever a mesma fonte de novo sem motivo.
6. Estratégia confirmada antes de cortar. Plano de gráficos confirmado antes de renderizar.
7. Arquivos do usuário em `bruto/` são imutáveis; tudo que é gerado vai para `edicao/` e `render/`.
8. Verificar o próprio resultado antes de mostrar (E4). Se você não entregaria, não mostre.
9. Copy: legenda e gráficos só com o que foi dito ou dado pelo usuário. Corrigir
   erro de reconhecimento do Whisper é permitido (é transcrição); reescrever a fala, não.
