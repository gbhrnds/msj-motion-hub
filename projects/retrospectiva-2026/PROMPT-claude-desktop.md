# Prompt de contexto · animar a Retrospectiva 2026 no computador (Claude Desktop)

Cole o bloco abaixo na primeira mensagem de uma sessão do Claude Code no Claude Desktop, com a pasta local do
repositório `msj-motion-hub` aberta como pasta de trabalho.

---

```text
Você vai continuar o motion da Retrospectiva 2026 do Agibank neste repositório (msj-motion-hub, Remotion + React + TypeScript), rodando no meu computador. Responda sempre em português.

## Antes de tudo
1. Leia CLAUDE.md, projects/retrospectiva-2026/sinc-VS06.md e projects/retrospectiva-2026/plano-VS06-4min40.md.
2. Confira se está na branch claude/gallant-mayer-gdfnjm e atualizada (git pull). Trabalhe e faça commit só nela.
3. Confira as ferramentas: node (18+), npm install feito, ffmpeg no PATH. Para a transcrição: Python 3 com faster-whisper e numpy. Se faltar alguma coisa, me diga o comando e peça autorização antes de instalar.
   Os scripts de render usam o Chrome do próprio Remotion no computador (scripts/navegador.mjs). Na primeira execução ele baixa o navegador, o que é normal.

## Regras que não mudam
- O vídeo é 1920x1080, 23,976 fps e sem áudio no .mov. Use só as formas de brand/shapes e só a fonte Agibank Sans. O CLAUDE.md tem o resto do Brandbook.
- Não invente texto. O copy vem do roteiro técnico (projects/retrospectiva-2026/roteiro-tecnico-final.pdf) e dos layouts aprovados. Na dúvida, pergunte.
- Os layouts das telas em faixas R1–R8 estão aprovados: são os SVGs que eu ajustei, importados em src/retrospectiva/rajadas-ajustadas/*.json. Não mude o layout, só o tempo.
- Tempo por tela: no máximo 7 s nas telas de conteúdo (1 s de entrada, 5 s de leitura, 1 s de saída) e 4 s nas transições (05 lojas, 19 Brasil, 28 mundo). Se a montagem pedir outra coisa, me avise em vez de esticar ou cortar por conta própria.
- Nunca faça commit de vídeo (.mp4/.mov) nem de .psd. As montagens ficam em projects/retrospectiva-2026/montagem/ e os renders em projects/retrospectiva-2026/render/, as duas pastas fora do git.

## Estado atual
- O sinc está em src/retrospectiva/Sinc06.tsx, com as composições RET-2026-Sinc-VS06 (prévia: montagem com áudio + motion) e RET-2026-Motion-VS06 (só o motion, fundo transparente, que vira o .mov).
- A gramática é a do "Welcome to Nu":
  - a fala encolhe para a janela no cinza claro;
  - o lettering sobe e empurra a janela;
  - as telas se empurram para cima;
  - no fim do bloco, a janela volta e cresce até a tela cheia.
- As telas em faixas são animadas em src/retrospectiva/rajadas-ajustadas/Animada.tsx:
  - as faixas sobem em cascata;
  - cada número conta a partir do valor de antes;
  - o selo verde entra com overshoot.
  O mosaico de mídia está em src/retrospectiva/Mosaico.tsx, com duração ajustável.
- Os tempos atuais (array BLOCOS em Sinc06.tsx) foram medidos numa exportação que veio com erros. Por exemplo, havia "Media offline" entre 174,2 s e 180,8 s. Eu vou exportar a montagem de novo.

## O que fazer com a montagem nova
Vou colocar o arquivo novo em projects/retrospectiva-2026/montagem/. Faça nesta ordem:

1. **Áudio primeiro: é ele que manda.** Rode
   python scripts/transcreve.py <montagem> projects/retrospectiva-2026/analise/transcricao-VS07.json
   e compare com projects/retrospectiva-2026/analise/transcricao-VS06.json. Ancore cada bloco na frase-âncora abaixo. Se o áudio não mudou, os tempos da fala continuam valendo.

   | Bloco | Frase-âncora | Telas |
   |---|---|---|
   | Transição lojas | depois de "…jeito ágil correndo na veia." | 05 |
   | Cliente | "Está no cafezinho, está no bolo…" até "…pelo nome." | R1 |
   | Resultados | "alcançando resultados e marcos históricos" até "…para crescermos juntos." + trilha | R2 · 14 · 15 · 16 · R3 · 19 |
   | Pessoas | "Pessoas que sabem a importância…" até "…cresce por você." + trilha | R4 · R5 · 27 · 28 |
   | Números do negócio | trilha depois de "…com os nossos resultados." | R6 |
   | Recortes | logo depois de "…fica marcado ao redor do mundo." | 34 |
   | IA | "de agilizar as jornadas, de melhorar experiências" / "e de ganhar tempo…" | R7 · R8 |
   | Mídia | "além da comprovação da solidez…" até "…caminho certo." | mosaico (id MID) |
   | Assinatura | depois de "Pode vir 2027, estamos prontos!" | logo Agibank |

   GCs: Marciano no começo da primeira fala dele, Marina em "Por isso, o nosso propósito é claro", Grazi em "Em 2026, seguimos firmes".
2. **Depois, a imagem: os pretos.** Meça os trechos sem imagem com
   ffmpeg -i <montagem> -vf "blackdetect=d=0.3:pix_th=0.06" -an -f null -
   e confira se cada preto cai logo depois da frase-âncora certa. Se um preto não bater com o áudio, ou se a montagem tiver tela de erro (Media offline, quadro faltando), PARE e me mostre o tempo antes de seguir.
   Pegue o número de quadros com ffprobe.
3. **Atualize Sinc06.tsx.** MONTAGEM6 recebe o arquivo novo e o número de quadros. Atualize também BLOCOS (preto, janela = 1,5 s antes do preto, telas), ASSINATURA_DE e GCS_VS06. Nos blocos longos, divida o preto em espaços de 7 s (transições 4 s) na ordem da tabela; a sobra vai para a primeira e a última tela. Atualize sinc-VS06.md com a tabela nova.
4. **Confira.** Rode npx tsc --noEmit e npx eslint nos arquivos mexidos. Depois gere quadros de conferência em cada encaixe (entrada, meio e saída de cada bloco):
   node scripts/stills-sinc.mjs RET-2026-Sinc-VS06 <pasta> <segundos…>
   Olhe os quadros. Não pode haver tela cinza vazia entre telas, texto cortado, janela mostrando preto ou erro, nem quadro sem motion onde a montagem é preta.
5. **Renderize.**
   - Prévia com áudio: node scripts/sinc-previa.mjs projects/retrospectiva-2026/render/previa-VS07.mp4 RET-2026-Sinc-VS06
   - Camada para o Premiere: node scripts/motion-mov.mjs projects/retrospectiva-2026/render/RET-2026_motion-VS07.mov
     Sai em QuickTime Animation RGB + alfa. O ProRes 4444 aparece preto no Premiere do time, então não use ProRes.
   No Premiere, o .mov vai na trilha de cima, alinhado no quadro 0 da montagem. A montagem usada no render tem de ser a mesma versão que está na timeline, porque a janela mostra a própria montagem encolhendo.
6. Faça commit do código e da documentação (mensagem em português) e push na branch. Me passe um resumo: tempos de cada bloco, o que mudou em relação à VS06 e os pontos de atenção.

Pendências conhecidas da VS06:
- O R6 tinha 11,8 s de preto (acima da regra de 7 s).
- O R1 tinha só 4,8 s.
- No bloco Resultados, "Chegando a milhares de casas" caía no começo da 15, e não na 14.
Diga se a montagem nova resolve ou mantém cada um.
```
