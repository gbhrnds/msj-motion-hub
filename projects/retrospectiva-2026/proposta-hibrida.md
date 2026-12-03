# Retrospectiva 2026 · proposta híbrida "Janela + Faixas" (v2)

**Fonte:** `roteiro-tecnico-final.pdf` (roteiro técnico final ajustado, ~5 min, cenas 01–51), 2026-12-03.
**Base visual:** propostas A (Janela) e C (Faixas), mescladas. Quadros em `storyboard/hibrida/`
(composição `RET-2026-Hibrida`), animatic da costura em `RET-2026-Transicao-Quadrado`, PDF em
`proposta-hibrida.pdf`. Texto em tela: só o que está na coluna MOTION do roteiro (e a fala, quando
vira lettering).

**O que mudou na v2 (retorno de 2026-12-03):** a abertura cai no b-roll da cena 01; o logo agi fica
o vídeo todo (grande na abertura e na assinatura, mosca no resto); os módulos dos gráficos têm altura
fixa e só a largura varia; entrou a costura retângulo ↔ quadrado; mapa renumerado (01–51).

## 1. O sistema (regras da identidade mista)

1. **Tudo é módulo oficial.** Fala, dado e transição vivem em painéis com cantos
   arredondados (16px; 30px nos grandes) e **vãos diagonais**, como os módulos
   de `agibank-motion-hub/assets/modulos` (Brandbook p.49–54). A janela é um painel; a faixa
   também.
2. **Gesto único de costura: retângulo ↔ quadrado.** A fala em tela cheia fecha até uma janela
   quadrada; o dado sobe e empurra a janela para fora. Na volta, um quadrado com a próxima fala
   sobe e abre até 16:9. É a mesma figura da abertura (ver §3).
3. **Gráficos: altura fixa, largura variável.** Todo módulo de dado tem a mesma altura (160px);
   o valor está só na largura, com base zero. Rótulo (ano) em módulo próprio, separado da barra
   por um vão diagonal.
4. **Logo agi o vídeo todo.** Grande e centralizado na abertura e na assinatura (cena 51); no
   resto, mosca no canto superior direito, alinhada à coluna de conteúdo. Versão positiva sobre
   cinza/branco, negativa sobre vídeo ou azul. A troca acontece sozinha, quando o fundo atrás da
   mosca muda.
5. **Fala em tela cheia, com GC sem placa** (nome Bold branco + traço verde de módulo).
6. **Faixas em cascata = transição de ato.** 2–3 painéis (azul, verde, branco) sobem com
   defasagem de 4–6 frames, cobrem a imagem, e a cena seguinte já chega no último painel.
7. **Cor:** fundo de informação cinza claro (exceção aprovada); **azul cheio só no dado do ano
   atual** e nas faixas; **verde só como sinal de resultado** (pílula com seta oficial) e acento.
8. **Direção única: tudo sobe.** Sem fade, sem blur. Texto sobe de dentro de uma máscara,
   números contam, saídas aceleram, entradas pousam com desaceleração forte.

## 2. Abertura: logo → b-roll (≈3s)

| Quadro | Tempo | O que acontece |
|---|---|---|
| H01 | 0–30f | Cinza claro. O logo **agi** sobe de dentro de uma máscara; o pingo verde entra por último, crescendo no próprio lugar. |
| H02 | 30–50f | O logo diminui e voa para o canto: vira a mosca. Ao mesmo tempo, um quadrado com o b-roll da cena 01 sobe de baixo. |
| H03 | 50–66f | **Quadrado → retângulo:** a janela abre até 16:9 (a imagem só recorta, nunca distorce). |
| H04 | 66f→ | B-roll em tela cheia com o V.O. do Marciano; a mosca troca para a versão negativa. |

Regras do logo respeitadas: sem rotacionar, distorcer, separar letras ou mudar proporção. Só
máscara, escala uniforme e deslocamento. **Precisa da sua aprovação** (animação de logo).

## 3. A costura retângulo ↔ quadrado

A referência fecha a fala num card quase quadrado, segura e deixa o gráfico empurrar o card para
fora. A nossa versão faz o mesmo com a gramática do Brandbook:

| Tempo | O que acontece |
|---|---|
| 0–14f | Fala em tela cheia (mosca negativa). |
| 14–32f | **Retângulo → quadrado:** a máscara fecha até um quadrado de 560px com canto de módulo grande (0 → 30px). As laterais fecham mais que o topo; a imagem só recorta. O cinza aparece e a mosca vira positiva. |
| 32–56f | O quadrado segura ~1s: a voz já é off. |
| 54–74f | O título do dado sobe de dentro da máscara e **empurra** o quadrado para cima (eles nunca se sobrepõem). As linhas de módulo sobem atrás, com defasagem de 3 frames. |
| 64–92f | As barras crescem **só na largura**, e os números contam junto. |
| 88–104f | Pílula do resultado e rodapé de período sobem. |
| 134–154f | Um quadrado com a próxima fala sobe e empurra o dado inteiro para fora, em bloco. |
| 166–184f | **Quadrado → retângulo:** a janela abre até a tela cheia. |
| 186–200f | O GC sobe. |

Animatic: composição `RET-2026-Transicao-Quadrado` (210 frames, ~8,8s a 23,976fps); quadros-chave em
`storyboard/hibrida/transicao/`.

## 4. Rodapé de período

É a linha pequena com asterisco no pé das telas de dado ("*3T25 vs. 3T26", "*Janeiro/25 a
novembro/26"). Vem da coluna MOTION do roteiro e diz a que período o número se refere. Fica sempre
no mesmo lugar, em Regular 24px. Aparece nas cenas 07, 08, 09, 11, 12, 13, 17 e 30. As cenas 21,
22, 23, 24, 25, 26, 31 e 32 não trazem período, então ficam sem rodapé, a não ser que vocês mandem.

## 5. Templates

| Código | Template | Quadro | Cenas |
|---|---|---|---|
| T1 | Fala em tela cheia + GC | H05 | 02, 03, 04, 06, 10, 20, 29, 33, 36, 41, 43, 44, 45, 48, 49 |
| T2 | Costura retângulo ↔ quadrado (fala → dado → fala) | H06 + animatic | entrada de 07, 11, 21, 30; volta para 10, 33, 41 |
| T3 | Comparativo (2025 × 2026, módulos de altura fixa) | H07 | 08, 11, 17, 22, 25 |
| T4 | De → para (duas linhas de módulo) | H09 | 13, 21, 23, 26, 30, 32* |
| T4b | Faixa de módulos por trimestre | H08 | 09 |
| T4c | Gráfico de curva (Agi+) | — | 15 |
| T5 | Lettering (número-herói em painel) | H10 | 07, 12, 18, 24, 31, 37, 38, 39, 40 |
| T6 | Pílulas que se acumulam | H11 | 16 |
| T7 | Mídia (lista + seletor + miniatura com headline) | H12 | 34, 46, 47 |
| T8 | Tela dividida (3 painéis diagonais) | H13 | 14, 27, 50 |
| T9 | Transição de ato (faixas + ilustração) | H14 | 05, 19, 28, 35, 42 |
| T10 | Assinatura: a mosca volta ao centro | H15 | 51 |

\* Cena 32 (Ratings): uma linha por agência (Fitch Ratings, Moody's Local, S&P Global).

## 6. Mapa das cenas

| Cena | Tipo no roteiro | Texto em tela (coluna MOTION) | Template |
|---|---|---|---|
| abertura | logo | logo agi | H01–H03 |
| 01 | b-roll + V.O. Marciano | — | quadrado → retângulo, tela cheia (H04) |
| 02–04 | Juliano, Grazi, Marina | — | T1 |
| 05 | transição | — (lojas enfileiradas viram uma loja) | T9 |
| 06 | Juliano | — | T1 |
| 07 | lettering | Reclame AQUI · 90% dos problemas resolvidos · *Novembro/25 a outubro/26 | T2 → T5 |
| 08 | comparativo | Total NPS · 2025 72 · 2026 77 · ⭡ 7% · *Janeiro/25 a novembro/26 | T3 |
| 09 | gráfico | Ranking de reclamações BCB · 8ª posição → 27ª posição · ↓ 19 posições · *3T25 vs. 3T26 | T4b |
| 10 | Marina | — | T2 → T1 |
| 11 | comparativo | Clientes ativos · 2025 6,3 mi. · 2026 8,3 mi. · ⭡ 29% · *3T25 vs. 3T26 | T2 → T3 |
| 12 | lettering | 77% a mais de originação bruta · *3T25 vs. 3T26 | T5 |
| 13 | gráfico | Carteira de crédito · R$ 34,4 bilhões → R$ 38,8 bilhões · ⭡ 12% · *3T25 vs. 3T26 | T4 |
| 14 | tela dividida | — (campanhas Simone, SJ da Thay e Santos) | T8 |
| 15 | gráfico | Agi+ (gráfico do relatório de resultados) | T4c |
| 16 | lettering | Open finance, CDB e carteiras digitais para todos os clientes | T6 |
| 17 | comparativo | Funding · 2025 R$ 35,3 bi. · 2026 R$ 40,8 bi. · ⭡ 15% · *3T25 vs. 3T26 | T3 |
| 18 | lettering | FIDC Agibank III · R$ 2,1 bilhões | T5 |
| 19 | transição | — (bonequinhos acendendo no mapa do Brasil) | T9 |
| 20 | Grazi | — | T1 |
| 21 | gráfico | eNPS · 54 → 68 · ⭡ 26% | T2 → T4 |
| 22 | comparativo | Inscritos no Programa de Estágio · 2025 4.437 · 2026 5.540 · ⭡ 25% | T3 |
| 23 | gráfico | Treinamentos · 176 → 442 · ⭡ 150% | T4 |
| 24 | lettering | Tô de Dono · 421 contemplados em 2026 | T5 |
| 25 | comparativo | Pessoas reconhecidas · 2025 1.726 · 2026 2.133 · ⭡ 23,6% | T3 |
| 26 | gráfico | Promoções · 377 → 557 · ⭡ 47% | T4 |
| 27 | tela dividida | manchete simulada (texto a receber) | T8 + painel de manchete |
| 28 | transição | — (mapa-múndi com países acendendo) | T9 |
| 29 | Marina | — | T1 |
| 30 | gráfico | Lucro líquido · R$ 210 mi. → R$ 276 mi. · ⭡ 31% · *3T25 vs. 3T26 | T2 → T4 |
| 31 | lettering | 10% de market share · Crédito consignado INSS | T5 |
| 32 | gráfico | Ratings · AA- → AA (Fitch Ratings, Moody's Local, S&P Global) | T4 (3 linhas) |
| 33 | Juliano | — | T1 |
| 34 | mídia | Recorte 01 (manchete) · Recorte 02 (dois primeiros parágrafos) | T7 |
| 35 | transição | — (robozinho acenando) | T9 |
| 36 | Grazi | — | T1 |
| 37 | lettering | Hoje, mais de 40% dos nossos atendimentos já são feitos por IA | T5 |
| 38 | lettering | Dados 100% centralizados e conversacionais no Databricks | T5 |
| 39 | lettering | AgiFlow pode acelerar o tempo de entregas de 90 para 15 dias | T5 |
| 40 | lettering | AgêncIA com 22 agentes atuando juntos | T5 |
| 41 | Marina | — | T2 → T1 |
| 42 | transição | — (takes do Agi na NYSE) | T9 (painéis de arquivo subindo) |
| 43–45 | Juliano, Marina, Grazi | — | T1 |
| 46 | mídia | G1 · Bloomberg Línea · Finsiders Brasil · Forbes Brasil · Infomoney (miniatura das matérias, com a headline) | T7 |
| 47 | mídia | Bloomberg Línea · Brazil Journal · Neofeed | T7 |
| 48, 49 | Grazi, Marina | — | T1 |
| 50 | os três juntos | — | T8 |
| 51 | assinatura | logo (fim da trilha) | T10 |

As cenas 37–40 entram em rajada: cada lettering empurra o anterior para cima.

## 7. Decisões e dúvidas para você

1. **Assinatura (cena 51):** o roteiro diz "Assinatura logo Agibank". Seguindo o combinado (agi o
   vídeo todo), a mosca volta ao centro e cresce: o vídeo fecha como abriu. Se a assinatura tiver
   que ser a marca completa **agibank**, basta trocar o arquivo nesse quadro.
2. **Mosca no canto direito:** o esquerdo fica livre para o GC e o rodapé. Confirma?
3. **Rodapé:** sem período nas cenas 21–26, 31 e 32. Ficam sem rodapé ou vocês mandam o período?
4. **Ranking (cena 09):** com altura fixa, os trimestres viram uma faixa de módulos em que a
   largura é a posição. Confirmar os valores no `Ouvidoria - 2025 vs 2026.pptx`.
