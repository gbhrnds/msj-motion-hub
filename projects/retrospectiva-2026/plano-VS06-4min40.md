# Plano VS06 · até 4min40s (rodada 7, 2026-12-07)

A VS05 tem 6:30 (390 s). Para chegar a no máximo 4:40 (280 s), as métricas seguidas viram uma tela só, no modelo de
faixas (rajada da cena 06 do roteiro): cada faixa entra empurrando a anterior, os números contam e o verde marca
o resultado positivo. O roteiro original já agrupava as métricas assim (cenas 06, 08, 11 e 19).

## Regras de tempo
- Tela de conteúdo: **7 s no máximo** (1 s de entrada, 5 s de leitura, 1 s de saída).
- Tela de transição (lojas, mapa do Brasil, mapa-múndi): **4 s no máximo**.

## Ordem dos espaços (pretos) para a remontagem

| # | Tela | Junta | Fala por cima (roteiro técnico) | Preto |
|---|---|---|---|---|
| 1 | 05 lojas (transição) | — | trilha | 4 s |
| 2 | **R1 · Cliente** | 07 + 08 + 09 | Tá no cafezinho, no bolo e nas pessoas que conversam e conhecem o cliente pelo nome. | 7 s |
| 3 | **R2 · Negócio** | 11 + 12 + 13 | alcançando resultados e marcos históricos, | 7 s |
| 4 | 14 colagem (campanhas) | — | chegando a milhares de casas por todo o país | 7 s |
| 5 | 15 Agi+ | — | e fortalecendo a nossa forma de agilizar, | 7 s |
| 6 | 16 Open finance | — | acolher e atender cada um. | 7 s |
| 7 | **R3 · Funding** | 17 + 18 | Afinal, o cliente é o nosso principal ativo… crescermos juntos. | 7 s |
| 8 | 19 mapa do Brasil (transição) | — | trilha | 4 s |
| 9 | **R4 · Pessoas 1** | 21 + 22 + 23 | Pessoas que sabem… para crescer na jornada | 7 s |
| 10 | **R5 · Pessoas 2** | 24 + 25 + 26 | ao lado dos nossos clientes… cresce com você. | 7 s |
| 11 | 27 colagem (feiras) | — | trilha | 7 s |
| 12 | 28 mapa-múndi (transição) | — | trilha | 4 s |
| 13 | **R6 · Números do negócio** | 30 + 31 + 32 | trilha | 7 s |
| 14 | 34 recortes | — | se conquista, evolui e fica marcado ao redor do mundo. | 7 s |
| 15 | **R7 · IA, dados** (tela dividida) | 37 + 38 | de agilizar jornadas, de melhorar experiências | 7 s |
| 16 | **R8 · AgiFlow e AgêncIA** | 39 + 40 | e de ganhar tempo para focar no que realmente importa: | 7 s |
| 17 | **Mídia · mosaico** | 46 + 47 | pelos principais investidores do mundo, além da comprovação… caminho certo. | 14 s |

Motion: 13 telas × 7 s + mídia 14 s + 3 transições × 4 s = **117 s** (na VS05, ~233 s).
Estimativa: 390 − 116 ≈ **274 s (4:34)**, mantendo abertura, falas sem grafismo e assinatura como estão.

Para a janela funcionar como na VS05: deixar ~1 s de vídeo antes de cada preto (a imagem encolhe) e ~1 s depois
(a imagem volta), com a fala começando logo depois da volta.

## Telas novas (layout para aprovação)
`storyboard/rajadas/000–006.png` e `storyboard-rajadas.pdf`; código em `src/retrospectiva/Rajadas.tsx`
(composição `RET-2026-Rajadas`). Faixas: branco → azul Agibank → azul médio (R7 começa no azul para o AgiFlow
ficar sobre o branco); bordas levemente inclinadas, sem formas por cima do texto.

## Decisões da rodada 7b
- Texto, ordem, anos e notas exatamente como o roteiro técnico: ranking 8ª → 27ª posição, ↓ 19 posições; gráficos
  "a → b" (eNPS, Treinamentos, Promoções, Lucro líquido, Carteira de crédito, Ranking) sem ano.
- 77% sem rótulo (o roteiro não indica um).
- R6: as três agências com a mesma largura.
- R7 (37 + 38) em tela dividida, o mesmo lettering nas duas metades, as porcentagens em destaque.
- R8: AgiFlow e AgêncIA na mesma tela. Sobre o azul, o AgêncIA usa a versão negativa (letras azuis em branco, "IA" verde).
- 46 + 47: mosaico em pan (`Mosaico.tsx`), 4 matérias por vez, desfoque fora do centro; só logo, headline e
  veículo, como pede o roteiro ("miniatura das matérias, com a headline").

## Rodada 7c · layouts ajustados pelo time (2026-12-07)

- O time ajustou R1–R8 no Illustrator (`figma/rodada7-ajustado/*.svg`). Esses SVGs passam a ser o layout aprovado.
- Importados com `node scripts/figma/importa-ai-svg.cjs projects/retrospectiva-2026/figma/rodada7-ajustado src/retrospectiva/rajadas-ajustadas R1 … R8`.
  Formas e logos entram como saíram do arquivo; texto entra vivo, em Agibank Sans.
- Composição `RET-2026-Rajadas-Ajustadas` (um quadro por tela). O storyboard (`storyboard/rajadas/`, `storyboard-rajadas.pdf`) foi refeito a partir dela.
- R7 virou dois painéis arredondados com bordas inclinadas: azul com o 40% numa pílula verde, e cinza com o 100%.
- O gerador em `src/retrospectiva/Rajadas.tsx` fica só como origem.
