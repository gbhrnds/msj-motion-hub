# Storyboard — MSJ Dezembro/2026 · Abertura · V1

Composição de review: `MSJ-2026-12-Abertura-V1` (abertura + 1 volta + 10s finais).
Vinheta final (ainda não renderizada): `MSJ-2026-12-Abertura-V1-Completa` (10 min + 5 min de buffer).
No review o relógio conta só a duração do review; na completa ele começa em 10:00.

| Tela | Tipo | Duração | Texto principal | Pendências |
|---|---|---|---|---|
| tela_00 | abertura V1 (1x) | 10s | — (logo MSJ + relógio) | não está na redação: confirmar |
| tela_01 | tela_aguarde | 10s | O Momento Sempre Juntos começa já já... | — |
| tela_02 | tela_campanha (Minuto Jeito Agi) | 11s | Tem uma história emocionante que se conecte à nossa cultura? | "Artes feitas aqui" |
| tela_03 | tela_aguarde + logo MSJ | 10s | Falta pouco para estarmos juntos... | — |
| tela_04 | tela_campanha (Boas festas) | 11s | Que tal relembrar suas conquistas e listar o que pode ser melhor em 2027? | celebração com formas oficiais (sem emoji) |
| tela_05 | tela_aguarde | 10s | O Momento Sempre Juntos começa daqui a pouco... | — |
| tela_06 | tela_conteudo (Cursos obrigatórios) | 11s | E o prazo para concluir os novos cursos obrigatórios é dia 12 de janeiro! | CTA amarelo "Acesse uni.agi.com.br" + resto da frase embaixo |
| final_10s | 10s finais V1 | 10s | — (logo MSJ + relógio) | — |

Volta do loop: 63s → ~9,5 voltas nos 10 min de conteúdo.

Layout das telas de texto (02, 04, 06): grade da V1 (relógio à esquerda, logo agi
no topo, conteúdo a partir de x=660); negrito da redação = Bold 60px, regular =
Regular 40px; "Boas festas!" em verde #77DF40, 128px. Bloco de texto centrado
verticalmente no relógio (y = 540). Grafismos validados pela checagem de sobreposição.

## Revisão 2 (2026-12-15, pedidos do usuário)
- Logo Minuto Jeito Agi aplicado (`brand/logos/minuto-jeito-agi-*.svg`), 130px de altura.
- "Boas festas!" no verde padrão #77DF40 (exceção registrada em `brand/boas-praticas-visuais.md`).
- Telas 02, 04 e 06 com o texto centralizado na altura do relógio.
- Tela 06: CTA em box amarelo #FFD600 (texto azul escuro, SemiBold 44px, canto 14px) com
  "Acesse uni.agi.com.br"; "e agiliza pra não sofrer impactos no PPR." logo abaixo, na largura do box.
