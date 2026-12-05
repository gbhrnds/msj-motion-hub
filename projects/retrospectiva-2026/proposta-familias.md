# Retrospectiva 2026 · famílias padronizadas (v3.4)

**Base:** proposta híbrida v2 + retorno de 2026-12-04. Quadros em `storyboard/familias/`
(composição `RET-2026-Familias`); animatics `RET-2026-Abertura-Agi`, `RET-2026-Assinatura-Agibank`
e `RET-2026-Transicao-Quadrado`. PDF em `proposta-familias.pdf`.

## 1. O que mudou na v3

- **v3.4 · padrão de gráfico aprovado** (era o teste da v3.3): duas colunas retas com altura proporcional;
  só a base tem formato de módulo (corte diagonal alternado). **Ano na base (2025 · 2026), número na
  coluna**, em todos os comparativos, porque todos comparam 2025 com 2026. Crescimento em texto ao lado
  (seta verde + número), título embaixo. Período (*3T25 vs. 3T26, *Janeiro/25 a novembro/26) no rodapé da
  tela. Quadros das 11 cenas em `storyboard/graficos/` (composição `RET-2026-Graficos`).
- **v3.3 · texto com a largura do módulo:** o texto fora do módulo tem a mesma largura dele e fica
  centralizado nela (substitui o "texto na margem" da v3.2).
- **v3.3 · módulo sozinho = box de cantos arredondados** (40%, 100%, 421, 22, ~3x do Agi+).
- **v3.3 · Tô de Dono no cinza claro**, com o logo positivo (derivado; confirmar o oficial).
- **v3.3 · teste de colunas** (F06T, F06U), do esboço: colunas retas com altura proporcional; só a base tem formato de
  módulo (corte diagonal alternado); número e ano com respiro; crescimento em texto ao lado, com o título embaixo.
- **v3.2 · módulos de mesma altura:** numa fileira, todos os módulos têm a mesma altura e se encaixam; só a
  largura varia. Os vãos entre módulos alternam o sentido da diagonal (como a tela dividida), deixando
  as formas irregulares, mas encaixadas. O valor fica só no número. Com isso a versão B (ponte) perdeu o
  sentido e saiu: o crescimento é sempre a terceira coluna verde.
- **v3.2 · faixa para as cenas só de número** (07, 12, 18, 31), vinda da proposta C. Storyboard de todas as
  cenas de lettering em `storyboard-letterings.pdf`.
- **v3.2 · logo positivo no cinza claro**, com quadrado ↔ retângulo na abertura e na assinatura.

- **Formato único de módulo (v3.1):** todo módulo (coluna, base de ano, célula de tabela, pílula,
  linha de mídia, painel de número) é o mesmo quadrilátero arredondado. Os lados que encostam em outro
  módulo são vãos diagonais com o mesmo ângulo da tela dividida; os vãos horizontais são retos.
- **Gráficos em colunas verticais de módulos (v3.1):** cada coluna tem um módulo-base de altura fixa
  com o ano ou período, e em cima o módulo de valor, com altura proporcional ao valor (base zero).
  Número, ano, ícone e índice ficam centralizados dentro do módulo. O crescimento ganha destaque num
  **módulo verde, sempre na terceira coluna** (versão A). Versão B (alternativa): uma "ponte" verde liga
  o topo das duas colunas.
- **Rodapé:** só onde o roteiro traz o período. Onde não há, a tela fica sem rodapé.
- **GC:** só texto, sem barra: nome em Bold e cargo em Regular.
- **Cena 09:** só 3T25 e 3T26, mais o índice (↓ 19 posições) no módulo verde.
- **Mídia (v3.1):** a lista da v1 (frase do roteiro à esquerda, pilha de módulos à direita). Cada linha
  fechada mostra o logo do veículo; a linha ativa se abre no card padrão: logo, headline e nome do veículo.
- **Letterings (v3.1):** centralizados na tela, com o número centralizado no módulo.
- **Agi+ (cena 15):** gráfico recriado na nossa família, com o logo Agi+ oficial.
- **Programas sem logo** (AgiFlow, AgêncIA): wordmark em Agibank Sans, início Light azul,
  final Bold verde, pingo de todo "i" em verde. **Tô de Dono:** logo oficial.
- **Logo:** abertura com o agi e assinatura como **Agibank**, as duas com animação própria.

## 2. As famílias

| Família | Regra fixa | Cenas |
|---|---|---|
| Logo | Abertura: agi grande no quadrado azul. Resto do vídeo: mosca no canto superior direito. Fim: assinatura Agibank | abertura, todas, 51 |
| Fala | Tela cheia; GC só texto (nome + cargo), no canto inferior esquerdo; costura retângulo ↔ quadrado | 02–04, 06, 10, 20, 29, 33, 36, 41, 43–45, 48–50 |
| Gráfico | Cabeçalho no mesmo lugar (Medium 56, azul); colunas de 520px = módulo de valor (número centralizado) + módulo-base (ano centralizado); crescimento = módulo verde na 3ª coluna, conteúdo centralizado; rodapé só se houver período | 08, 09, 11, 13, 15, 17, 21, 22, 23, 25, 26, 30 |
| Tabela | Linhas de módulo de altura fixa, vãos diagonais alinhados entre linhas; texto centralizado na célula; valor antigo Light, valor novo em módulo azul com a seta | 32 |
| Lettering | Composição centralizada; número-herói centralizado num módulo azul; marca de programa (logo ou wordmark) + resto da frase; pílulas como fileira de módulos | 07, 12, 16, 18, 24, 31, 37–40 |
| Mídia | Frase à esquerda + pilha de módulos azuis com o logo do veículo; a linha ativa abre no card branco (logo · headline · veículo), uma de cada vez | 34, 46, 47 |
| Transição | Faixas azul, verde e branca em cascata; ícone novo no último painel | 05, 19, 28, 35, 42 |

## 3. Animações de logo

**Abertura · agi positivo no cinza (~4,3s, `RET-2026-Abertura-Agi`):**
1. Fundo cinza claro (#F3F3F3). O agi azul sobe de dentro de uma máscara no centro e o pingo verde
   nasce no próprio lugar, com um leve rebote.
2. O agi encolhe e voa para o canto, virando a mosca, enquanto um quadrado com o b-roll da cena 01 sobe.
3. **O quadrado vira retângulo** até a tela cheia. A mosca troca para a versão negativa exatamente
   quando o vídeo passa por baixo dela.

**Assinatura · do agi ao Agibank (~5,3s, `RET-2026-Assinatura-Agibank`):**
1. Na tela dividida (cena 50), os painéis laterais saem, um para cima e outro para baixo, e **o retângulo
   do meio vira quadrado**.
2. O quadrado sai para cima e revela o cinza; a mosca volta ao centro e cresce, já positiva.
3. O "bank" é revelado por um corte diagonal e o pingo pulsa uma vez. Fim: Agibank positivo no cinza.

O agi da mosca é exatamente a parte "agi" do logo Agibank (mesma geometria, conferida no SVG oficial),
então a assinatura nasce da própria mosca, sem troca de arte. Nenhuma letra sai do lugar: só máscara,
escala uniforme e deslocamento do conjunto. **Precisa da aprovação de vocês** (animação de logo).

## 4. Mídia: matérias lidas dos links

| Cena | Veículo | Headline (como publicada) | Logo |
|---|---|---|---|
| 46 | G1 | Agibank precifica IPO nos EUA a US$ 12 por ação e estreia na Bolsa de Nova York nesta quarta-feira | do site |
| 46 | Bloomberg Línea | Agibank estreia após primeiro IPO de empresa brasileira na NYSE desde o Nubank | do site |
| 46 | Finsiders Brasil | Agibank capta US$ 240 milhões e estreia na Nyse valendo US$ 1,9 bi | **falta** (o servidor de imagens do site recusou o download) |
| 46 | Forbes Brasil | Agibank Movimenta US$ 276 Milhões em Sua Estreia na Bolsa de NY | do site |
| 46 | InfoMoney | Agibank lança IPO nos EUA que pode levantar US$ 830 milhões | do site |
| 47 | Bloomberg Línea | Agibank supera turbulência no consignado e volta a crescer com aumento nos empréstimos | do site |
| 47 | Brazil Journal | Em “founder mode”, Marciano volta ao comando do Agibank | **falta** (o logo do site é texto em fonte própria, não arquivo) |
| 47 | NeoFeed | Agibank vai além do consignado e busca receita recorrente com assinatura para a baixa renda | do site |

Logos de terceiros em `midia/logos/` (versões monocromáticas para fundo claro, do próprio site).
Antes de publicar, vale confirmar com o jurídico/comunicação o uso das marcas dos veículos.

## 5. Ícones novos (estudos do agibank-motion-hub, branch `claude/gracious-cerf-fcyuwk`)

Copiados para `brand/icons/novos/`: `store` e `store-alt` (cena 05), `brazil-map` (19),
`world-map` (28), `robot` (35 e acento de 37–40), `database` (38), `agents` (40), `trophy` (25),
`graduation-cap` (22) e `book` (23). Os `cofrinho` ficaram de fora porque o roteiro não pede.
Quando os estudos forem aprovados e entrarem no `main`, a gente troca a origem.

## 6. Decisões e dúvidas

1. ~~Versão A ou B~~: resolvido na v3.2 (módulos de mesma altura → terceira coluna verde).
2. **Contraste do wordmark:** verde sobre cinza claro tem contraste baixo para leitura (o Brandbook pede
   texto azul-escuro sobre o cinza). Em tamanho grande funciona como marca, mas a alternativa segura é o
   wordmark sobre azul-escuro: início Light **branco** e final Bold verde.
3. **Tô de Dono:** recebemos só a versão negativa (branca). A positiva (azul) foi derivada trocando o
   branco pelo azul Agibank. Confirmar ou mandar a oficial.
4. **Cena 34:** os recortes 01 e 02 ainda não têm link (o do roteiro anterior era um redirecionamento
   do Google).
5. **GC:** falta o cargo de Juliano, Graziella e Marina.
6. **Ratings:** confirmar que AA- → AA vale para as três agências.
