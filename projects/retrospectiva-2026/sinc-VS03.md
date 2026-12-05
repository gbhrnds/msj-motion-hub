# Retrospectiva 2026 · sinc do motion com a montagem VS03 (2026-12-05)

Montagem: `MONTAGEM_VS02_RETROSPECTIVA_2026-claude` (4:39, 23,976 fps), salva como
`projects/retrospectiva-2026/montagem/MONTAGEM_VS03.mp4` (fora do git). Os trechos pretos da montagem são os
espaços do motion; os tempos da fala vêm da transcrição palavra a palavra da própria montagem.

Composições:
- `RET-2026-Sinc-VS03`: prévia (montagem com áudio + motion por cima).
- `RET-2026-Motion-VS03`: só o motion, fundo transparente. É esta camada que vira o **.mov QuickTime Animation
  (RGB + alfa)**. No Premiere: trilha de cima, alinhada no quadro 0 da montagem.

## Gramática (como no "Welcome to Nu")

1. **Fala → janela:** a imagem encolhe de verdade (0,6 s) para a janela de cantos 30 px no cinza claro e segura ~0,6 s.
   Pode começar sobre imagem, ainda com a pessoa falando.
2. **O lettering empurra a janela:** sobe de baixo e tira a janela pelo topo, num único movimento vertical.
3. **Entre telas do mesmo bloco:** a próxima empurra a anterior para cima.
4. **Volta:** a última tela sobe e sai, a janela entra por baixo com a fala, para no centro e cresce até a tela cheia.
5. **Transições cheias** (lojas 05, mapa do Brasil 19, mapa-múndi 28): as faixas cobrem a tela, sem fade; a volta é em janela.
6. **Motion blur** direcional (só no eixo do movimento) em tudo o que se desloca, proporcional à velocidade.
7. Dentro de cada tela: faixas sobem em cascata, texto sobe linha a linha (ou palavra a palavra na 34, 46, 47) de
   dentro de uma máscara, números grandes contam, módulos entram com um leve overshoot.
8. **Abertura:** agi sobe letra por letra, o pingo verde entra por último com bounce; a janela com a montagem sobe,
   empurra o logo e cresce até a tela cheia.
9. **Assinatura:** a tela dividida encolhe para a janela; o Agibank sobe letra por letra empurrando a janela; pingo com bounce.

Para o encolhimento ser real no .mov com alfa, nesses ~1–2 s de cada transição o .mov traz a própria montagem
dentro da janela. Por isso, no render final, a montagem usada aqui precisa ser **a mesma versão** exportada no Premiere.

## Telas e tempos

| Tela | Bloco | Entrada | Saída | Duração | Fala / trilha |
|---|---|---|---|---|---|
| Abertura agi | — | 00:00:00:00 | 00:00:03:17 | 3.7 s | (preto inicial) |
| GC Marina | — | 00:00:19:13 | 00:00:24:00 | 4.4 s | Por isso, o nosso propósito é claro. |
| GC Grazi | — | 00:00:27:23 | 00:00:32:00 | 4.1 s | Mas, em 2026, seguimos firmes nessa luta, |
| 05 | Transição lojas | 00:00:46:20 | 00:00:51:15 | 4.8 s | (só trilha) |
| 07 | Cafezinho | 00:00:58:00 | 00:01:02:08 | 4.4 s | Está no cafezinho, está no bolo |
| 08 | Cafezinho | 00:01:02:08 | 00:01:06:18 | 4.4 s | e está nas pessoas que conhecem o nosso cliente pelo nome. (+ trilha) |
| 11 | Resultados | 00:01:16:19 | 00:01:21:20 | 5.0 s | (trilha, depois de “alcançando resultados e marcos históricos”) |
| 12 | Resultados | 00:01:21:20 | 00:01:25:04 | 3.3 s | Chegando a milhares de casas em todo o país. |
| 15 | Resultados | 00:01:25:04 | 00:01:28:09 | 3.2 s | Fortalecendo a nossa forma de agilizar, |
| 16 | Resultados | 00:01:28:09 | 00:01:31:05 | 2.8 s | acolher e atender cada um. |
| 17 | Resultados | 00:01:31:05 | 00:01:35:00 | 3.8 s | Afinal, o cliente é o nosso principal ativo. |
| 18 | Resultados | 00:01:35:00 | 00:01:40:19 | 5.8 s | E o resultado de tudo isso justifica novos investimentos para crescermos juntos. |
| 13 | Resultados | 00:01:40:19 | 00:01:45:08 | 4.5 s | (trilha) |
| 19 | Resultados | 00:01:45:08 | 00:01:49:22 | 4.6 s | (trilha) |
| 21 | Pessoas | 00:01:58:05 | 00:02:01:10 | 3.2 s | Pessoas que sabem a importância da nossa luta |
| 22 | Pessoas | 00:02:01:10 | 00:02:04:10 | 3.0 s | e que se permitem superar desafios |
| 23 | Pessoas | 00:02:04:10 | 00:02:07:07 | 2.9 s | para crescer na jornada ao lado dos nossos clientes. |
| 24 | Pessoas | 00:02:07:07 | 00:02:10:21 | 3.6 s | Sempre alinhando os seus objetivos aos da empresa. |
| 25 | Pessoas | 00:02:10:21 | 00:02:13:17 | 2.8 s | Porque aqui a fórmula é simples. |
| 26 | Pessoas | 00:02:13:17 | 00:02:16:13 | 2.9 s | Você cresce, o Agibank cresce com você. |
| 28 | Mapa-múndi | 00:02:22:09 | 00:02:26:23 | 4.5 s | (só trilha) |
| 30 | Números do negócio | 00:02:32:21 | 00:02:39:17 | 6.8 s | (trilha, depois de “responsabilidade com os nossos resultados”) |
| 31 | Números do negócio | 00:02:39:17 | 00:02:46:12 | 6.8 s | (trilha) |
| 32 | Números do negócio | 00:02:46:12 | 00:02:53:08 | 6.8 s | (trilha) |
| 34 | Recortes | 00:02:58:09 | 00:03:03:06 | 4.8 s | que se conquista, evolui e fica marcado ao redor do mundo. |
| 37 | IA | 00:03:14:17 | 00:03:19:15 | 4.9 s | de agilizar as jornadas, |
| 38 | IA | 00:03:19:15 | 00:03:24:13 | 4.9 s | de melhorar experiências |
| 39 | IA | 00:03:24:13 | 00:03:29:11 | 4.9 s | e de ganhar tempo para o que realmente importa. (+ trilha) |
| 40 | AgêncIA | 00:03:34:20 | 00:03:39:23 | 5.1 s | (trilha) |
| 46 | Mídia | 00:03:52:09 | 00:03:59:05 | 6.8 s | pelos principais investidores do mundo. (+ trilha) |
| 47 | Mídia | 00:03:59:05 | 00:04:05:18 | 6.6 s | Além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo. |
| Assinatura Agibank | — | 00:04:29:03 | 00:04:39:05 | 10.1 s | (fim da trilha) |

## Decisões que precisam do OK de vocês

- **07 e 08** entram sobre a fala "Está no cafezinho… pelo nome" (a partir de 0:58) e usam os 3,5 s de preto
  depois dela; o 09 (Ranking BCB) ficou de fora.
- **Bloco 1:16–1:50:** a fala do meio pede 15→18 no tempo dela; para ocupar a trilha antes e depois entraram
  11 (antes), 12 (sobre "Chegando a milhares de casas"), 13 Carteira de crédito e 19 mapa do Brasil (depois).
  O 14 (tela dividida com fotos) saiu, porque o trecho é preto.
- **Bloco 1:58–2:16 (pessoas):** seis telas em 18 s, ~3 s cada. Dá leitura, mas fica corrido; se der para abrir
  mais ~2 s de trilha no fim desse bloco, eu redistribuo.
- **2:22–2:26:** mapa-múndi (28) depois das feiras. O 27 (feiras) saiu: vocês já usaram as imagens reais.
- **2:32–2:53 (trilha):** 30 Lucro líquido, 31 market share e 32 Ratings, ~6,8 s cada.
- **34:** entra sobre a fala "que se conquista…" (2:58) e sai em corte quando o personagem entra (3:03). Sem a transição do robô.
- **37–39:** ~4,9 s cada (antes eram 1,5–2,6 s). **40 AgêncIA** foi para o preto de 3:34–3:39.
- **46 e 47:** 6,8 s e 6,5 s.
- Telas 13 e 30 ainda usam o layout anterior (não passaram pelo Figma).
