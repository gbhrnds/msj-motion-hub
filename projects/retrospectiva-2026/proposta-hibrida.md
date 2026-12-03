# Retrospectiva 2026 · proposta híbrida "Janela + Faixas"

**Fonte:** `roteiro-tecnico-final.pdf` (roteiro técnico final, ~5 min, 50 cenas), 2026-12-03.
**Base visual:** propostas A (Janela) e C (Faixas) aprovadas para mistura. Quadros em
`storyboard/hibrida/` (composição `RET-2026-Hibrida`), PDF em `proposta-hibrida.pdf`.
Texto em tela: só o que está na coluna MOTION do roteiro (e a fala, quando vira lettering).

## 1. O sistema (regras da identidade mista)

1. **Tudo é módulo oficial.** Fala, dado e transição vivem em painéis com cantos
   arredondados (16px; 30px nos grandes) e **vãos diagonais** de ~44px, como os módulos
   de `agibank-motion-hub/assets/modulos` (Brandbook p.49–54). É isso que funde as
   duas propostas: a "janela" é um painel, e a "faixa" é um painel.
2. **Fala em tela cheia, com GC sem placa** (nome Bold branco + traço verde de módulo).
3. **Fala → janela:** quando a voz vira off sobre um dado, a fala encolhe para um painel
   (janela) e os painéis do dado sobem de baixo, empurrando a janela para fora (técnica
   principal da referência Nu).
4. **Faixas em cascata = transição.** 2–3 painéis (azul, verde, branco) sobem com
   defasagem de 4–6 frames, cobrem a imagem e a cena seguinte já chega no último painel.
5. **Fundo de informação cinza claro** (exceção aprovada); **azul cheio só no dado
   do ano atual** e nas faixas; **verde só como sinal de resultado** (pílula com seta
   oficial) e acento; amarelo raro.
6. **Direção única: tudo sobe.** Sem fade, sem blur. Texto entra palavra a palavra
   (`brand/estilo-tipografia-cinetica.md`), números contam, saídas aceleram.
7. **Rodapé de período** ("*3T25 vs. 3T26") sempre no mesmo lugar, Regular 24px.

## 2. Abertura: logo → pessoa falando (≈3s)

| Quadro | Tempo | O que acontece |
|---|---|---|
| H01 | 0–30f | Cinza claro. O logo **agi** sobe de dentro de uma máscara (como um painel abrindo), desaceleração forte. O pingo verde entra por último, crescendo no próprio lugar (nunca se desloca). |
| H02 | 30–50f | O logo sobe e sai acelerando; a janela de vídeo sobe de baixo (como na referência). |
| H03 | 50–66f | A janela cresce e abre o módulo de 2 painéis: um painel azul lateral entra pelo vão diagonal. |
| H04 | 66f→ | A janela vira tela cheia; entra o GC. |

Regras do logo respeitadas: sem rotacionar, distorcer, separar letras ou mudar
posição/proporção. Só máscara, escala uniforme e o pingo entrando no lugar.
**Precisa da sua aprovação** (animação de logo).

## 3. Templates

| Código | Template | Quadro | Cenas |
|---|---|---|---|
| T1 | Fala em tela cheia + GC | H04 | 02, 03, 04, 06, 10, 20, 28, 32, 35, 40, 42, 43, 44, 47, 48 |
| T2 | Fala → janela → dado (off) | H05 | entrada de 07, 11, 21, 29 (primeiro dado de cada bloco) |
| T3 | Comparativo (2025 × 2026 em painéis-barra) | H06 | 08, 11, 17, 22, 24 |
| T4 | Gráfico de → para (faixas) | H08 | 13, 21, 23, 25, 29, 31* |
| T4b | Gráfico de barras por trimestre | H07 | 09 |
| T4c | Gráfico de curva (Agi+) | — | 15 |
| T5 | Lettering (número-herói em painel) | H09 | 07, 12, 18, 23 (Tô de Dono), 30, 36, 37, 38, 39 |
| T6 | Pílulas que se acumulam | H10 | 16 |
| T7 | Mídia (lista + seletor + captura) | H11 | 33, 45, 46 |
| T8 | Tela dividida (3 painéis diagonais) | H12 | 14, 26, 50 |
| T9 | Transição de ato (faixas + ilustração) | H13 | 05, 19, 27, 34, 41 |
| T10 | Encerramento + logo | H14 | após 50 |

\* Cena 31 (Ratings): uma faixa por agência (Fitch Ratings, Moody's Local, S&P Global).

## 4. Mapa das cenas

| Cena | Tipo no roteiro | Texto em tela (coluna MOTION) | Template |
|---|---|---|---|
| 00 | (novo) abertura | logo agi | Abertura H01–H03 |
| 01 | b-roll + V.O. Marciano | — | janela da abertura cresce até tela cheia |
| 02–04 | Juliano, Grazi, Marina | — | T1 |
| 05 | transição | — (lojas enfileiradas viram uma loja) | T9 |
| 06 | Juliano | — | T1 |
| 07 | lettering | Reclame AQUI · 90% dos problemas resolvidos · *Novembro/25 a outubro/26 | T2 → T5 |
| 08 | comparativo | Total NPS · 2025 72 · 2026 77 · ⭡ 7% · *Janeiro/25 a novembro/26 | T3 |
| 09 | gráfico | Ranking de reclamações BCB · 8ª posição → 27ª posição · ↓ 19 posições · *3T25 vs. 3T26 | T4b |
| 10 | Marina | — | T1 |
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
| 23 (2ª) | lettering | Tô de Dono · 421 contemplados em 2026 | T5 |
| 24 | comparativo | Pessoas reconhecidas · 2025 1.726 · 2026 2.133 · ⭡ 23,6% | T3 |
| 25 | gráfico | Promoções · 377 → 557 · ⭡ 47% | T4 |
| 26 | tela dividida | manchete simulada (texto a receber) | T8 + painel de manchete |
| 27 | transição | — (mapa-múndi com países acendendo) | T9 |
| 28 | Marina | — | T1 |
| 29 | gráfico | Lucro líquido · R$ 210 mi. → R$ 276 mi. · ⭡ 31% · *3T25 vs. 3T26 | T2 → T4 |
| 30 | lettering | 10% de market share · Crédito consignado INSS | T5 |
| 31 | gráfico | Ratings · AA- → AA (Fitch Ratings, Moody's Local, S&P Global) | T4 (3 faixas) |
| 32 | Juliano | — | T1 |
| 33 | mídia | Recorte 01 (manchete) · Recorte 02 (dois primeiros parágrafos) | T7 |
| 34 | transição | — (robozinho acenando) | T9 |
| 35 | Grazi | — | T1 |
| 36 | lettering | Hoje, mais de 40% dos nossos atendimentos já são feitos por IA | T5 |
| 37 | lettering | Dados 100% centralizados e conversacionais no Databricks | T5 |
| 38 | lettering | AgiFlow pode acelerar o tempo de entregas de 90 para 15 dias | T5 |
| 39 | lettering | AgêncIA com 22 agentes atuando juntos | T5 |
| 40 | Marina | — | T1 |
| 41 | transição | — (takes do Agi na NYSE) | T9 (painéis de arquivo subindo) |
| 42–44 | Juliano, Marina, Grazi | — | T1 |
| 45 | mídia | G1 · Bloomberg Línea · Finsiders Brasil · Forbes Brasil · Infomoney | T7 |
| 46 | mídia | Bloomberg Línea · Brazil Journal · Neofeed | T7 |
| 47, 48 | Grazi, Marina | — | T1 |
| 50 | os três juntos | Pode vir, 2027! Estamos prontos! | T8 → T10 |

As cenas 36–39 entram em rajada: cada lettering empurra o anterior para cima.

## 5. Decisões e dúvidas para você

1. **Abertura:** no roteiro, a cena 01 é b-roll com V.O. do Marciano, não uma pessoa
   falando. A janela da abertura abre no b-roll da cena 01 (ordem do roteiro) ou direto
   no Juliano (cena 02)?
2. **Logo:** usei o **agi** (Brandbook: versão reduzida para comunicação interna e eventos).
   Se o vídeo também for para público externo (investidores, redes), o certo é o **agibank**.
3. **Numeração:** não existe cena 49 (vai de 48 para 50) e há duas cenas 23. Mantive a
   numeração do roteiro.
4. **Rodapé de período:** as cenas 21, 22, 23, 24, 25, 30 e 31 não trazem período.
   Fica sem rodapé ou vocês mandam o período?
