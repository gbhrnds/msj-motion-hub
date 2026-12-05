# Retrospectiva 2026 · o que ainda falta construir (após a v3.2)

**Data:** 2026-12-04. **Base:** roteiro técnico final (51 cenas), `proposta-familias.md` (v3.2),
`assets-faltantes.md`. Estado de cada cena hoje: **quadro** (storyboard estático aprovável),
**animatic** (movimento provisório) ou **nada**.

## 1. Onde estamos

| Bloco | Cenas | Estado |
|---|---|---|
| Abertura (agi positivo → quadrado → tela cheia) | 00–01 | animatic (aguarda aprovação) |
| Falas em tela cheia + GC | 02–04, 06, 10, 20, 29, 33, 36, 41, 43–45, 48, 49 | GCs recebidos (Marciano, Marina, Graziella); Juliano saiu do vídeo; falta o vídeo |
| Costura retângulo ↔ quadrado | entre fala e dado | animatic (`RET-2026-Transicao-Quadrado`) |
| Lettering | 07, 12, 16, 18, 24, 31, 37, 38, 39, 40 | **quadro de todas** (`storyboard-letterings.pdf`) |
| Gráficos de colunas | 08, 09, 11, 13, 17, 21, 22, 23, 25, 26, 30 | **quadro de todas** (padrão aprovado, `storyboard/graficos/`) |
| Curva Agi+ | 15 | quadro |
| Tabela Ratings | 32 | quadro |
| Mídia | 46 | quadro |
| Mídia | 34, 47 | quadro no storyboard de motion (34: recorte 02 Finsiders pronto; recorte 01 com manchete a confirmar) |
| Tela dividida | 14, 27, 50 | máscaras .mov com alfa (QuickTime Animation) + mattes por painel; 50 agora em dois painéis; vídeos entram no Premiere |
| Transições de ato | 05, 19, 28, 35 | quadro + motion (42 é vídeo puro) |
| Assinatura (tela dividida → quadrado → Agibank) | 51 | animatic (aguarda aprovação) |

**Storyboard de motion (2026-12-05):** `storyboard-motion.pdf` cobre todas as telas animadas (37 páginas de
cena, 4 quadros-chave tirados da animação real, composições `RET-2026-M-*`). As entradas de cada família já
estão em código (`src/retrospectiva/Movimento.tsx`); os tempos são provisórios até o corte do vídeo.

## 2. O que falta construir (código e arte)

1. ~~Quadros das cenas que ainda não têm~~: feitos no storyboard de motion (05, 14, 27, 28, 34, 35, 47).
2. ~~Base das colunas sem ano~~: resolvido em 2026-12-05 (ano na base em todos os comparativos).
   Falta só atualizar o animatic da costura (`RET-2026-Transicao-Quadrado`) para o padrão novo.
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

   As entradas já existem (storyboard de motion); falta o refino final de cada família, sincronizado com o áudio editado.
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
| Ratings | 32 | AA- → AA vale para as três agências? |
| Manchete do recorte 01 | 34 | revistafatorbrasil.com.br não abriu daqui; texto exato da manchete |
| Logos Finsiders e Brazil Journal | 46, 47 | hoje em texto |
| Direito de uso das capturas e marcas de veículos | 34, 46, 47 | jurídico/comunicação |
| Tô de Dono positivo oficial | 24 (se for usado em fundo claro) | hoje derivado |
| Contraste do wordmark (verde sobre cinza) | 39, 40 | manter, ou passar para azul-escuro |

## 4. Ordem sugerida

1. Aprovar os quadros desta rodada (letterings, colunas, logo).
2. Fechar os quadros que faltam (item 2.1) e as ilustrações das transições.
3. Animar família por família (motion final), já com os tempos do vídeo editado.
4. Montar a composição completa, rodar o QA e renderizar.

## Revisão de 2026-12-05 (comentários na página de KV)

- Gráficos: título e sufixo alinhados às bordas do bloco seta + número; quebras pedidas em 09 e 22; "bi." junto do número no 17.
  Na 09, "Ranking de reclamações" fica mais largo que o 19 no corpo 56 (manter ou reduzir o corpo?).
- Faixas: Reclame AQUI e FIDC Agibank III na largura do número; complementos em duas linhas na altura do número;
  31 com "Crédito consignado INSS" em cima, como os outros.
- 16, 37 e 38: frases escaladas para a largura da fileira/box (teto de 150 px nas 37/38).
- 27: veículo "Ranking FACAMP 2026". 28: mapa começa azul médio e vira azul Agibank.
- 50: só duas pessoas, tela dividida em dois. A assinatura (51) ainda parte de três painéis: acompanhar.
- Máscaras para o Premiere: `node scripts/mascaras-mov.mjs <saída>` gera `RET-2026_cenaNN_alpha.mov`
  (cinza com os painéis vazados, trilha de cima) e `RET-2026_cenaNN_matte-N.mov` (Track Matte Key por painel).
  Os .mov não vão para o git.
