# Retrospectiva 2026 · revisão pós-sinc (VS02) · 2026-12-05

Comentários do time sobre a prévia do sinc, o que mudou em cada tela e o que fica para a fase de animação.
Telas refeitas em `src/retrospectiva/Revisao.tsx` (composições `RET-2026-R-*`); exportação para o Figma em
`scripts/figma-svg.mjs` (composições `RET-2026-SVG-*`).

## 1. Como o Nubank leva a fala para o motion (reanálise)

Sequências tiradas do "Welcome to Nu" em 0:08, 0:40, 1:20 e 2:55 (6 qps):

1. **Fala → janela.** A fala em tela cheia encolhe (~0,6s, saída rápida e pouso suave) para uma janela
   de cantos arredondados com ~46% da largura, centralizada, no fundo cinza claro. O GC some antes.
2. **A janela segura ~1s** com a pessoa ainda falando. É o momento em que o público entende que vai entrar dado.
3. **O dado empurra a janela.** O bloco gráfico sobe de baixo e empurra a janela para fora pelo topo,
   na mesma velocidade (um único movimento vertical, sem crossfade).
4. **Volta.** Para voltar, o bloco sobe e sai, a janela entra por baixo, para no centro e cresce até a tela cheia.
5. Isso acontece em **todas** as passagens fala ↔ grafismo. Wipe de cor cheia só nas viradas de capítulo.

Aplicação aqui:

- Toda entrada de lettering passa pela **janela** (`J-Marina`, `J-Grazi`: card de 880×495, raio 30, no cinza claro).
- Transições de capítulo **cheias** (lojas 05, mapa do Brasil 19, mapa-múndi 28, agente 35): as três faixas
  cobrem a tela inteira, sem a fala aparecendo por cima. A volta para a fala é **sempre em janela**.

## 2. O que mudou em cada ponto do feedback

| Feedback | O que foi feito |
|---|---|
| Algumas cenas com imagens do Minuto Jeito Agi | Trocadas por quadros da própria montagem VS02 (`storyboard/montagem/*.jpg`): Marina, Grazi, b-roll e as duas juntas. |
| GCs invertidos | A primeira a falar (0:19) é a **Marina**; a segunda (0:28) é a **Grazi**. Corrigido em `Sinc.tsx`. |
| Formato editável | SVG por tela: textos editáveis em Agibank Sans, formas vetoriais, fotos e ícones em camadas nomeadas. Ver §4. |
| Faixas nos números | 11, 21, 23 e 26 agora são **faixas em cascata** (2025 na branca, 2026 na azul, crescimento na azul-escura). |
| Palavra que se divide | 39 AgiFlow: "de 90" e "para 15 dias" se afastam; a seta verde surge no vão. |
| Tags que se acumulam | 32 Ratings: AA- → AA, e as três agências entram como pílulas, uma por batida. (16 já era assim.) |
| Lojas, mapa-múndi, agente em tela cheia | 05, 28 e 35 (e 19) refeitas como transição cheia; a volta é pela janela. |
| Vídeo → lettering sempre em janela | Janela antes de 07, 11, 21, 34, 37 e 46 (ver §3). |
| 34 "e se constrói…" | Frase entra palavra por palavra; recortes no mesmo card das reportagens. **Recorte 01 continua faltando** (ver §6). |
| 37 a 40 rápidas demais | Ver §3: precisam de ~4–6s cada; hoje têm 1,5–2,6s. |
| Investidores (46): só abria o G1 | As cinco matérias agora ficam todas visíveis em cards empilhados, entrando uma a cada 6 quadros (como o arquivo da NYSE no Nubank). 47 segue o mesmo desenho. |
| Letterings corridos | Ver §3: proposta de abrir respiros na fala. |

## 3. Tempo de leitura × tempo disponível na VS02

Regra usada: ~1,2s de entrada + 0,3s por palavra/número + 1s com tudo parado na tela.

| Cena | Mínimo p/ leitura | Hoje na VS02 | Situação |
|---|---|---|---|
| 07 Reclame AQUI | 4,0s | 2,0s | curta |
| 08 NPS | 4,6s | 1,7s | curta |
| 09 Ranking BCB | 5,5s | 1,5s | curta |
| 11 Clientes ativos | 4,6s | 1,4s | curta |
| 12 Originação | 4,0s | 2,5s | curta |
| 15 Agi+ | 4,3s | 2,9s | curta |
| 16 Open finance… | 5,2s | 1,8s | curta |
| 17 Funding | 4,9s | 3,8s | quase |
| 18 FIDC | 4,0s | 6,2s | ok |
| 21 eNPS | 3,7s | 3,2s | quase |
| 22 Estágio | 4,9s | 2,7s | curta |
| 23 Treinamentos | 3,7s | 1,6s | curta |
| 24 Tô de Dono | 4,3s | 5,3s | ok |
| 25 Reconhecidas | 4,0s | 2,4s | curta |
| 26 Promoções | 3,7s | 3,1s | quase |
| 37 IA 40% | 5,8s | 1,9s | curta |
| 38 Databricks | 4,3s | 1,5s | curta |
| 39 AgiFlow | 5,8s | 2,6s | curta |
| 40 AgêncIA | 4,0s | 4,2s | ok |
| 46 Investidores (5 matérias) | ~8s | 2,3s | curta |

Proposta para a montagem (decisão de vocês no Premiere):

- **Bloco 0:58–1:13** (07, 08, 09, 11, 12): a fala corre sem pausa e pede ~22s de lettering para 15s de fala.
  Abrir **2–3s de trilha** entre "…pelo nome." e "E foi isso…", e entre "…marcos históricos." e "Chegando a…".
- **Bloco 1:16–1:31** (15–18): abrir ~2s depois de "…atender cada um.".
- **Bloco 2:29–2:39** (37–40): separar "De agilizar jornadas." / "De melhorar experiências." / "E de ganhar tempo…"
  com ~2s de trilha entre cada uma, e segurar o 40 nos 4s de trilha que já existem.
- **46**: estender a trilha depois de "…investidores do mundo." para ~8s (ou ficar com 3 matérias).
- Onde não der para abrir respiro, **juntar letterings** na mesma fala (ex.: 08 e 09 lado a lado) em vez de cortar o tempo de leitura.

## 4. Como editar no Figma

1. Instale a Agibank Sans no computador (os pesos Light a ExtraBold) antes de abrir os arquivos.
2. Arraste os `RET-2026_<cena>.svg` para o canvas do Figma. Cada um vira um frame 1920×1080 com:
   textos editáveis (nome da camada = o próprio texto), `módulo` e `fundo` (vetores), `foto …`, `ícone …`, `logo`.
3. Ajuste texto, tamanho, posição, escala e cor à vontade. Não precisa manter a estrutura das camadas.
4. Para trazer de volta: me passe o link do arquivo (ou exporte os frames de novo como SVG). Eu leio as
   posições e os tamanhos e aplico no código, antes de animar.

O `RET-2026_<cena>.png` ao lado de cada SVG é a referência de como a tela está no render.

## 5. Para a fase de animação (depois do layout aprovado)

- **Abertura:** logo agi sobe letra por letra; o pingo verde entra por último.
- **Assinatura Agibank (51):** letra por letra, pingo verde com bounce. Versão com 2 painéis (só Marina e Grazi).
- **Princípios de animação em tudo:** antecipação curta, overshoot leve nos módulos, follow-through no texto
  (cada linha assenta depois da anterior), arcos nas entradas diagonais.
- **Motion blur** em todos os movimentos rápidos (janela, faixas, cards). No Remotion: `<CameraMotionBlur>`
  (pacote `@remotion/motion-blur`, já instalado).
- **Faixas e transições sem fade** (só deslocamento), como já combinado nas vinhetas.
- **34:** frase palavra por palavra, cards de recorte entram como os das reportagens.

## 6. Em aberto

- **Logos dos recortes (34):** Revista Fator Brasil e Finsiders Brasil estão em texto; os sites bloqueiam o
  download daqui. Mandem os arquivos (jpg/svg/png) que eu troco.
- **Manchete do recorte 02:** usei o título da matéria do Finsiders ("Ranking global de fintechs tem cinco
  brasileiros e apenas sete mulheres"). Confirmar.
- **Falas do Juliano** redistribuídas: a indicação de OFF por cena nos documentos ainda está com os nomes antigos
  em alguns pontos; pela montagem, quem fala em cada trecho é: 0:19–0:27 Marina · 0:28–0:47 Grazi ·
  0:52–0:57 Marina · 0:58–1:03 Grazi · 1:04–1:13 Marina · 1:14–1:21 Grazi · 1:32–1:56 Grazi ·
  2:04–2:09 Marina · 2:10–2:35 Grazi · 2:40–2:55 Marina · 2:56–3:19 Grazi · 3:20–3:27 Marina · 3:32 as duas.
- Cenas sem lugar na VS02: 13, 19, 30, 31, 32 (seguem exportadas para decidir).

## 7. Ajustes do Figma aplicados (TUDO.zip, 2026-12-05)

As 24 telas ajustadas à mão (07, 08, 11, 12, 15, 16, 17, 18, 21, 22, 23, 24, 25, 26, 31, 32, 34, 35, 37, 38, 39,
40, 46, 47) voltaram para o código com a posição e o tamanho do Figma (`src/retrospectiva/TelaFigma.tsx`,
composições `RET-2026-F-*`, layouts em `src/retrospectiva/figma/*.json`).

- O Figma exporta o texto em curvas; `scripts/figma/importa-svg.cjs` reconhece cada linha (cor + proporção da
  tinta) e devolve o texto em Agibank Sans no mesmo tamanho e posição. O que não é texto fica como o vetor do Figma.
  Correções manuais em `projects/retrospectiva-2026/figma/ajustes-2026-12-05.json`.
- Ficaram em curva, como o Figma mandou: letras soltas, "tô de dono." e o logo "O jeito agi" (24), o
  complemento da 37 e "de market share" (31).
- **34:** a coluna da direita agora tem os dois recortes só com logo e manchete (recorte 01 = Revista Fator Brasil,
  manchete enviada pelo time; recorte 02 = Finsiders Brasil).
- **34 e 47:** o espaço entre "Se conquista," e "Além da" estava apertado no Figma (a maiúscula ficou mais larga
  sem reajustar a linha); abri 14 px.
- Comparação lado a lado com o Figma: diferenças só de antisserrilhado.
