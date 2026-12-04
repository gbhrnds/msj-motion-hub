# Retrospectiva 2026 · o que ainda falta construir (após a v3.2)

**Data:** 2026-12-04. **Base:** roteiro técnico final (51 cenas), `proposta-familias.md` (v3.2),
`assets-faltantes.md`. Estado de cada cena hoje: **quadro** (storyboard estático aprovável),
**animatic** (movimento provisório) ou **nada**.

## 1. Onde estamos

| Bloco | Cenas | Estado |
|---|---|---|
| Abertura (agi positivo → quadrado → tela cheia) | 00–01 | animatic (aguarda aprovação) |
| Falas em tela cheia + GC | 02–04, 06, 10, 20, 29, 33, 36, 41, 43–45, 48, 49 | regra definida (F03); falta o vídeo |
| Costura retângulo ↔ quadrado | entre fala e dado | animatic (`RET-2026-Transicao-Quadrado`) |
| Lettering | 07, 12, 16, 18, 24, 31, 37, 38, 39, 40 | **quadro de todas** (`storyboard-letterings.pdf`) |
| Gráficos de colunas | 08, 09, 30 | quadro |
| Gráficos de colunas | 11, 13, 17, 21, 22, 23, 25, 26 | **nada** (mesma família, só trocar os dados) |
| Curva Agi+ | 15 | quadro |
| Tabela Ratings | 32 | quadro |
| Mídia | 46 | quadro |
| Mídia | 34, 47 | **nada** (mesma família; 34 sem link) |
| Tela dividida | 50 | quadro; 14 e 27 **nada** |
| Transições de ato | 19 | quadro; 05, 28, 35, 42 **nada** |
| Assinatura (tela dividida → quadrado → Agibank) | 51 | animatic (aguarda aprovação) |

## 2. O que falta construir (código e arte)

1. **Quadros das cenas que ainda não têm** (rápido, mesma família):
   - comparativos 11, 13, 17, 21, 22, 23, 25 e 26;
   - mídia 34 e 47;
   - tela dividida 14 (campanhas) e 27 (feiras + manchete);
   - transições 05, 28, 35 e 42.
2. **Base das colunas sem ano.** Nas cenas 13, 21, 23 e 26 o roteiro dá só "de → para", sem ano. Na 13 dá para
   usar o período do rodapé (3T25 · 3T26), como na 30. Nas 21, 23 e 26 não há período: a base fica vazia ou
   sai (decisão abaixo).
3. **Ilustrações das transições:**
   - 05: lojas enfileiradas que viram uma loja;
   - 19: bonequinhos no mapa do Brasil;
   - 28: mapa-múndi com países acendendo;
   - 35: robozinho acenando.

   Temos os ícones novos (loja, mapas, robô), mas falta o estilo de execução de cada animação.
4. **Motion final de cada família** (etapa 05 do pipeline), com entrada, saída e contagem:
   - colunas crescendo e números contando;
   - faixa em cascata;
   - número-herói;
   - wordmark escrevendo;
   - pílulas por batida da fala;
   - tabela em cascata;
   - lista de mídia abrindo o card;
   - curva do Agi+ desenhando.

   Hoje só a costura e o logo estão animados.
5. **Composição completa no tempo do roteiro:** um único `RET-2026-Completa` com todas as 51 cenas, a mosca
   o vídeo inteiro e as costuras entre fala e dado. O `roteiro.md` do projeto ainda está na versão antiga
   (34 cenas) e precisa ser regerado a partir do roteiro técnico final (etapa 01).
6. **QA de marca** (etapa 04) e **render final** (etapa 06) em mp4, 1920×1080, 23,976 fps.

## 3. O que depende de vocês (bloqueia a arte-final)

| Item | Cena | O que falta |
|---|---|---|
| Vídeo editado / brutos | todas as falas, 01, 14, 27, 42 | o corte das falas define o tempo de cada cena |
| V.O. do Marciano em português (IA) | 01 | define o tempo da abertura |
| Aprovar as animações de logo | 00, 51 | animação de logo pede aprovação |
| Cargos do GC | Juliano, Graziella, Marina | — |
| Ratings | 32 | AA- → AA vale para as três agências? |
| Links da cena 34 | 34 | recortes 01 e 02 |
| Manchete simulada | 27 | texto exato e qual ranking |
| Logos Finsiders e Brazil Journal | 46, 47 | hoje em texto |
| Direito de uso das capturas e marcas de veículos | 34, 46, 47 | jurídico/comunicação |
| Tô de Dono positivo oficial | 24 (se for usado em fundo claro) | hoje derivado |
| Contraste do wordmark (verde sobre cinza) | 39, 40 | manter, ou passar para azul-escuro |
| Base das colunas sem período | 21, 23, 26 | base vazia ou sem base |

## 4. Ordem sugerida

1. Aprovar os quadros desta rodada (letterings, colunas, logo).
2. Fechar os quadros que faltam (item 2.1) e as ilustrações das transições.
3. Animar família por família (motion final), já com os tempos do vídeo editado.
4. Montar a composição completa, rodar o QA e renderizar.
