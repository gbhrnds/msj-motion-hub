---
name: estudio-edicao
description: Editar vídeo bruto com fala (depoimento, mensagem de liderança, entrevista, cobertura de evento) no MSJ Motion Hub — transcrever, remover hesitações/gaguejos/pausas, adicionar motion graphics Agibank (lower third, destaque, tópicos, cartela, legenda) e renderizar o mp4. Use sempre que o usuário enviar um arquivo de vídeo para editar, pedir para "limpar" uma fala, tirar "ééé", cortar pausas, legendar ou colocar grafismos num vídeo gravado.
---

# Estúdio de edição (vídeo bruto → mp4 editado)

Fluxo completo em `agents/edicao/` — leia `E0-visao-geral.md` primeiro e siga
as etapas na ordem, parando onde cada uma manda esperar aprovação:

1. `E1-ingestao-transcricao.md` — organizar `bruto/`, transcrever (cache), checar qualidade, perguntar.
2. `E2-decupagem-cortes.md` — `detecta.py` → revisar → **estratégia aprovada** → `corta.py`.
3. `E3-motion-graphics.md` — `graficos.json` → `monta_props.py` → stills → **aprovação**.
4. `E4-render-qa.md` — render Remotion `EdicaoVideo` → `finaliza.py` → autoavaliação → entrega.

Princípios (do video-use): a transcrição palavra a palavra é a fonte da verdade;
áudio primeiro, imagem só nos pontos de decisão; perguntar → confirmar →
executar → iterar → registrar em `edicao/projeto.md`. Nunca assumir o tipo de
vídeo: olhar o material, perguntar, depois editar.

Brandbook vale para tudo que o hub desenha (CLAUDE.md, `brand/`). A fala do
vídeo é preservada (exceção à regra "sem áudio", que vale só para vinhetas MSJ).
