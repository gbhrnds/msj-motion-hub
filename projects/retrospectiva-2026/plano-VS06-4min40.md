# Plano VS06 · até 4min40s (rodada 7, 2026-12-07)

A VS05 tem 6:30 (390 s). Para chegar a no máximo 4:40 (280 s), as métricas seguidas viram uma tela só, no modelo de
faixas (rajada da cena 06 do roteiro): cada faixa entra empurrando a anterior, os números contam e o verde marca
o resultado positivo. O roteiro original já agrupava as métricas assim (cenas 06, 08, 11 e 19).

## Regras de tempo
- Tela de conteúdo: **7 s no máximo** (1 s de entrada, 5 s de leitura, 1 s de saída).
- Tela de transição (lojas, mapa do Brasil, mapa-múndi): **4 s no máximo**.

## Ordem dos espaços (pretos) para a remontagem

| # | Tela | Junta | Fala por cima | Preto |
|---|---|---|---|---|
| 1 | 05 lojas (transição) | — | trilha | 4 s |
| 2 | **R1 · Cliente** | 07 + 08 + ranking BCB | Está no cafezinho… pelo nome. | 7 s |
| 3 | **R2 · Negócio** | 11 + 13 + 12 | Chegando a milhares de casas em todo o país. | 7 s |
| 4 | 14 colagem (campanhas) | — | trilha | 7 s |
| 5 | 15 Agi+ | — | Fortalecendo a nossa forma de agilizar, | 7 s |
| 6 | 16 Open finance | — | acolher e atender cada um. | 7 s |
| 7 | **R3 · Funding** | 17 + 18 | Afinal, o cliente é o nosso principal ativo. E o resultado… crescermos juntos. | 7 s |
| 8 | 19 mapa do Brasil (transição) | — | trilha | 4 s |
| 9 | **R4 · Pessoas 1** | 21 + 22 + 23 | Pessoas que sabem… ao lado dos nossos clientes. | 7 s |
| 10 | **R5 · Pessoas 2** | 24 + 25 + 26 | Sempre alinhando… o Agibank cresce com você. | 7 s |
| 11 | 27 colagem | — | trilha | 7 s |
| 12 | 28 mapa-múndi (transição) | — | trilha | 4 s |
| 13 | **R6 · Números do negócio** | 30 + 31 + 32 | trilha | 7 s |
| 14 | 34 recortes | — | que se conquista, evolui e fica marcado ao redor do mundo. | 7 s |
| 15 | **R7 · IA** | 37 + 38 + 39 | de agilizar as jornadas… no que realmente importa: | 7 s |
| 16 | 40 AgêncIA | — | trilha | 7 s |
| 17 | 46 mídia | — | pelos principais investidores do mundo. | 7 s |
| 18 | 47 mídia | — | Além da comprovação… caminho certo. | 7 s |

Motion: 15 telas × 7 s + 3 transições × 4 s = **117 s** (na VS05, ~233 s).
Estimativa: 390 − 116 ≈ **274 s (4:34)**, mantendo abertura, falas sem grafismo e assinatura como estão.

Para a janela funcionar como na VS05: deixar ~1 s de vídeo antes de cada preto (a imagem encolhe) e ~1 s depois
(a imagem volta), com a fala começando logo depois da volta.

## Telas novas (layout para aprovação)
`storyboard/rajadas/000–006.png` e `storyboard-rajadas.pdf`; código em `src/retrospectiva/Rajadas.tsx`
(composição `RET-2026-Rajadas`). Faixas: branco → azul Agibank → azul médio (R7 começa no azul para o AgiFlow
ficar sobre o branco); bordas levemente inclinadas, sem formas por cima do texto.

## Para confirmar
- **Ranking BCB na R1:** veio da cena 06 do roteiro (e do exemplo), mas não estava na montagem. Usei 8ª → 27ª,
  19 posições (`Graficos.tsx`, cena 09); o roteiro diz 4ª → 27ª, 23 posições. Qual vale? Ou sai a faixa?
- **77% na R2** ficou sem rótulo à esquerda (a frase é "77% a mais de originação bruta"; não criei rótulo novo).
- **46 e 47** têm várias manchetes; com 7 s cada, cabem ~3 manchetes por tela.
