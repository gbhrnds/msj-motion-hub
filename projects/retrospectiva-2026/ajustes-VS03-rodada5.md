# Ajustes VS03 · rodada 5

Montagem: `montagem/MONTAGEM_VS03_RETROSPECTIVA_2026_v2.mp4` (1920×1080, 8997 quadros, 375,25 s).

## O que mudou na montagem v2

Os blocos foram medidos de novo pelo trecho preto do export (`blackdetect d=0.4 pix_th=0.08`).
A abertura e os GCs não mudaram (os cortes até 42 s são os mesmos da v1).

| Bloco | v1 (s) | v2 (s) |
|---|---|---|
| 05 lojas | 47,17–53,68 | 48,01–53,10 |
| 07–08 | 59,98–72,86 | 60,52–72,41 |
| 11–19 | 78,91–148,40 | 79,12–147,86 |
| 21–28 | 156,70–210,59 | 157,32–209,50 |
| 30–32 | 216,51–236,99 | 217,76–236,40 |
| 34 | 242,2–252,2 (saída por corte) | 241,6–250,71 (sai pela janela, como os outros) |
| 37–39 | 257,42–290,79 | 259,38–290,17 |
| 40 AgêncIA | 296,17–301,30 | **saiu**: o trecho virou os takes do IPO em NYC |
| 46–47 | 313,69–335,67 | 315,02–336,25 |
| Assinatura | 359,07 | 359,65 |

Dentro de cada bloco, as telas mantêm a proporção da lista do Premiere, com duas exceções:
- 14 (colagem) entra em 99,6 s (antes 101,5 s), para dar tempo de leitura às 4 manchetes;
- 46 vai até 328,4 s (13,4 s para as manchetes) e 47 fica com 7,9 s.

## Pedidos desta rodada

| Pedido | Feito |
|---|---|
| Padronizar todas as telas | 07, 12, 18 e 31 sem as faixas azul/verde; fundo cinza claro sólido, texto em azul escuro (`figma/index.ts`, `soCinza`) |
| Santos e São João da Thay na colagem 14 | `santos-1` (varal na Vila), `santos-2` e `santos-3` (elenco com a camisa), `SJT` (palco e estande) |
| Mesclar imagens e notícias, com tempo de leitura | manchetes entram uma a uma (quadros 8, 46, 82, 118), cada uma perto das imagens da própria campanha; paralaxe 0,6 e câmera mais lenta (600 px) para não saírem da tela |
| Rever a referência do Nubank | revisto: janela cheia → retângulo → quadrado empurrado pelos itens; volta com os itens subindo e a janela crescendo; colagem com câmera lateral contínua. A coreografia atual já segue isso |
| Player para comentar com tempo exato | página de revisão com a prévia, régua de cenas e notas presas ao quadro |
| Abrir no Remotion em vez de renderizar | o Remotion Studio não fica acessível fora deste ambiente na nuvem; o player de revisão substitui |

## Pendente

- A tela 40 (AgêncIA) não entrou na v2. Se ela deve voltar, precisa de um trecho na montagem.
- O preto de 248,3–250,7 s é curto (2,4 s); a 34 começa antes, sobre o vídeo, para caber a frase e os recortes.
