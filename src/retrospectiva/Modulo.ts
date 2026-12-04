/*
 * Formato único de módulo da Retrospectiva 2026.
 *
 * Todo módulo é um quadrilátero de cantos arredondados (16px; 30px nos grandes) cujos lados
 * internos (os que encostam em outro módulo) são vãos diagonais com inclinação FIXA:
 *   - vão vertical: inclina INCL_V (o topo fica mais à esquerda), o mesmo ângulo da tela dividida;
 *   - vão horizontal: reto (INCL_H = 0). Testamos inclinado e as fileiras ficaram desalinhadas.
 * Lados externos (borda do grupo) são retos. Assim colunas, base de ano, células de tabela,
 * pílulas e linhas de mídia seguem exatamente o mesmo desenho.
 */

export type P = [number, number];

export const INCL_V = 0.074; // dx/dy dos vãos verticais
export const INCL_H = 0; // dy/dx dos vãos horizontais (reto)
export const VAO = 20; // largura padrão do vão entre módulos

/** Linha "vertical": x(y) = x0 + k·y. */
export type LV = { x0: number; k: number };
/** Linha "horizontal": y(x) = y0 + s·x. */
export type LH = { y0: number; s: number };

export const vReta = (x: number): LV => ({ x0: x, k: 0 });
/** Vão vertical diagonal que passa por (x, y). */
export const vDiag = (x: number, y: number): LV => ({ x0: x - INCL_V * y, k: INCL_V });
export const hReta = (y: number): LH => ({ y0: y, s: 0 });
/** Vão horizontal diagonal que passa por (x, y). */
export const hDiag = (x: number, y: number): LH => ({ y0: y + INCL_H * x, s: -INCL_H });

const canto = (v: LV, h: LH): P => {
  const x = (v.x0 + v.k * h.y0) / (1 - v.k * h.s);
  return [x, h.y0 + h.s * x];
};

/** Módulo entre quatro linhas (esquerda, direita, topo, base). */
export const modulo = (esq: LV, dir: LV, topo: LH, base: LH): P[] => [
  canto(esq, topo),
  canto(dir, topo),
  canto(dir, base),
  canto(esq, base),
];

/**
 * Atalho para módulo isolado ou em fileira: caixa (x, y, w, h) com os lados indicados em diagonal.
 * As diagonais verticais são ancoradas na base da caixa (yRef), para que módulos da mesma
 * fileira com alturas diferentes mantenham o vão paralelo.
 */
export const caixa = (
  x: number,
  y: number,
  w: number,
  h: number,
  lados: { esq?: boolean; dir?: boolean; topo?: boolean; base?: boolean } = {},
  yRef = y + h,
): P[] =>
  modulo(
    lados.esq ? vDiag(x, yRef) : vReta(x),
    lados.dir ? vDiag(x + w, yRef) : vReta(x + w),
    lados.topo ? hDiag(x, y) : hReta(y),
    lados.base ? hDiag(x, y + h) : hReta(y + h),
  );
