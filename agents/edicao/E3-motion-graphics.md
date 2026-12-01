# E3 — Motion graphics

## Objetivo
Escrever o plano de gráficos (`edicao/graficos.json`), validar e aprovar os
stills antes de renderizar. Os gráficos são componentes Remotion da marca em
`src/edicao/` (composição `EdicaoVideo`).

## Antes de começar
- Leia `brand/boas-praticas-visuais.md` e a seção de linguagem visual do CLAUDE.md.
- Skills: `remotion-best-practices` (markup/sequencing/vídeo), `choreograph`
  (ordem e papéis) e `animate` (curvas) — o projeto vence em conflito.

## Componentes disponíveis

| tipo | Para quê | Zona | Duração padrão |
|---|---|---|---|
| `lowerThird` | nome + cargo de quem fala | inferior esquerda, acima da legenda | 5s |
| `destaque` | número ou palavra-chave dita na fala ("32%") | lateral (direita/esquerda) | 5s |
| `topicos` | lista curta (2–4 itens) do que está sendo enumerado | lateral | 8s |
| `cartela` | abertura, capítulo, encerramento (tela cheia, cobre o vídeo; a voz continua) | tela cheia | 3,5s |
| `logo` | "agi" fixo no canto superior direito (some nas cartelas) | canto | o vídeo todo |
| `legendas` | legenda queimada, 3–6 palavras por vez | inferior centro | — |

Fundos: `azul` (padrão em destaque/cartela), `azulMedio`, `azulEscuro`,
`branco` (padrão em lower third/tópicos), `cinzaClaro`. A cor do texto sai da
tabela de contraste aprovada automaticamente. Precisa de um tipo novo?
Crie em `src/edicao/Graficos.tsx` só com valores do `tokens.json` e avise.

## Plano (`edicao/graficos.json`)
```json
{
  "legendas": {"ativo": true, "palavraAtiva": false, "maxPalavras": 6},
  "logo": {"ativo": true, "versao": "negativa"},
  "graficos": [
    {"tipo": "lowerThird", "nome": "Ana Souza", "cargo": "Diretora de Gente", "em": {"segundo": 1.0}},
    {"tipo": "destaque", "valor": "32%", "texto": "de crescimento no ciclo",
     "em": {"texto": "trinta e dois por cento", "antecipar": 0.3}, "duracao": 5},
    {"tipo": "topicos", "titulo": "Próximos passos", "em": {"texto": "nossos próximos passos"},
     "itens": [{"texto": "Item 1", "em": {"texto": "primeiro"}}, {"texto": "Item 2", "em": {"texto": "segundo"}}]},
    {"tipo": "cartela", "titulo": "Momento Sempre Juntos", "em": {"segundo": 0}, "fundo": "azul"}
  ]
}
```
- `em` por **texto falado** em vez de segundos: o gráfico continua no lugar
  certo se o corte mudar. `antecipar` = tempo de entrada da animação, para o
  número "pousar" junto com a palavra dita. `ocorrencia: 2` para a 2ª vez que a frase aparece.
- Os textos dos gráficos vêm da fala ou do usuário (nome, cargo). Nunca invente
  dado, número ou frase de efeito. Na dúvida, pergunte.
- `logo.versao`: `negativa` (branco) para vídeo escuro/médio; `positiva` para vídeo muito claro.

## Regras de ritmo (worked examples, não dogma)
- Gráfico de leitura: mínimo 3s; 5–7s para número + frase; tópicos ≥ 1,5s por item.
- Nunca revelar dois elementos independentes ao mesmo tempo (um, pausa, o próximo).
- Densidade: no máximo um gráfico lateral por vez; deixe o rosto respirar. Em
  vídeo de 1–2 min, 3–6 gráficos costumam bastar.
- Cartela não divide a tela com nenhum outro gráfico nem com legenda (o
  `monta_props.py` e a composição garantem).
- Gráfico nunca cobre o rosto: se a pessoa estiver enquadrada à direita, use
  `"lado": "esquerda"`. Confira no still.

## Validar e montar
```bash
python3 scripts/edicao/monta_props.py --edit-dir projects/X/edicao
```
Erros de sobreposição, frase não encontrada, tempo além do fim ou fundo fora
da paleta param o processo: corrija o plano.

## Stills para aprovação (equivale ao storyboard)
Um still no meio de cada gráfico + 1 frame só com legenda:
```bash
npx remotion still src/index.ts EdicaoVideo projects/X/edicao/verificacao/g00.png --frame=<quadro> --props=projects/X/edicao/props.json
```
Quadro = `(inicio + duracao/2) * 23.976`. Se o Chrome do Remotion não baixar
(rede restrita), passe `--browser-executable=<chrome headless local>`.
Monte uma grade (contact sheet) e mostre ao usuário. **Espere aprovação.**
