# Retrospectiva 2026 · sinc do motion com a montagem VS06 (4:25, 2026-12-09)

Montagem enviada pelo time como `MONTAGEM_VS04_RETROSPECTIVA_2026.mp4` (4:26,4, 23,976 fps, 6.388 quadros). Foi salva como
`projects/retrospectiva-2026/montagem/MONTAGEM_VS06_RETROSPECTIVA_2026.mp4` (fora do git) para não confundir com a VS04 antiga.

Composições:
- `RET-2026-Sinc-VS06`: prévia, com a montagem e o áudio por baixo do motion.
- `RET-2026-Motion-VS06`: só o motion, com fundo transparente. Vira o **.mov QuickTime Animation (RGB + alfa)**. No Premiere,
  vai na trilha de cima, alinhado no quadro 0 da montagem.

A gramática é a mesma da VS03/VS05 (`sinc-VS03.md`): janela que encolhe, lettering que empurra, telas que se empurram e
janela que volta. As métricas seguidas agora são as telas em faixas R1–R8, do layout ajustado pelo time
(`src/retrospectiva/rajadas-ajustadas/Animada.tsx`):

- **Entrada (≈1 s):** as faixas sobem em cascata, uma a cada 5 quadros. O conteúdo de cada faixa sobe de dentro da máscara
  na ordem rótulo → valor de antes → seta (abre da esquerda) → valor de agora. O valor de agora conta a partir do de antes
  (72 → 77). Por último entra o selo verde, com leve overshoot.
- **R7:** o fundo branco sobe e os dois painéis sobem defasados. O 40% e o 100% contam, e a pílula verde pulsa uma vez.
- **Saída (≈1 s):** as faixas saem pelo topo, de cima para baixo, levando o conteúdo junto.
- **Mídia:** o mosaico em pan, com duração ajustada ao preto. Cada grupo de 4 matérias fica ~2,3 s parado.

## Timeline

| Preto (s) | Telas (início → fim, s) | Fala |
|---|---|---|
| 0,0–3,7 | abertura agi | — |
| 47,6–49,8 | 05 lojas (2,4× mais rápida, para caber em 2,2 s) | trilha |
| 57,2–62,0 | R1 | Está no cafezinho, está no bolo, e está nas pessoas que conhecem o nosso cliente pelo nome. |
| 68,0–108,7 | R2 68,0 · 14 75,8 · 15 82,8 · 16 89,8 · R3 96,8 · 19 103,8 | alcançando resultados… → …crescermos juntos. |
| 118,1–143,7 | R4 118,1 · R5 125,1 · 27 132,7 · 28 139,7 | Pessoas que sabem… → …cresce por você. |
| 151,9–163,7 | R6 (11,8 s) | trilha |
| 174,2–180,8 | 34 recortes | (logo depois de "…fica marcado ao redor do mundo") |
| 186,1–199,0 | R7 186,1 · R8 192,5 | de agilizar as jornadas… → …realmente importa. |
| 220,6–227,5 | mosaico de mídia | além da comprovação… → …caminho certo. |
| 250,5–fim | assinatura Agibank | — |

GCs: Marciano 4,6–9,6 · Marina 19,75–24,2 · Grazi 27,75–32,2.

## Pontos de atenção na montagem
- **174,2–180,8 s: "Media offline"** (tela vermelha do Premiere) no lugar do preto da 34. O motion cobre o trecho inteiro,
  mas é bom reconectar a mídia antes do export final.
- **R6 com 11,8 s:** o preto passa da regra de 7 s. A tela segura o tempo todo; se o preto for cortado para 7 s, basta
  atualizar o tempo neste arquivo e em `Sinc06.tsx`.
- **R1 com 4,8 s** de preto, porque a fala dele é curta. A entrada usa 1,5 s de janela sobre a imagem antes do preto.
- **Bloco Resultados:** os pretos seguem espaços de 7 s na ordem do plano, por isso a fala anda um pouco à frente das telas.
  "Chegando a milhares de casas" cai no começo da 15 (Agi+), não na 14 (campanhas).
