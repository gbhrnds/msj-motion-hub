import React from "react";

/*
 * Motion blur SEM <filter> SVG (rodada VS06 v2).
 * No render paralelo o Chrome headless às vezes deixa de desenhar, num quadro solto, um elemento com filter="url(#…)"
 * (sumiu o "Databricks" no quadro 7347 do .mov; o still do mesmo quadro saía certo). Foi a mesma causa das letras que
 * sumiam no logo. Aqui o rastro é feito com cópias do próprio item ao longo do último quadro de movimento
 * (obturador 0,6), somadas com o mesmo peso (plus-lighter), e um blur CSS nativo leve só para fundir as cópias.
 * 22/12: antes era 1/(j+1) em "over", que só dá média onde todas as cópias se cobrem; nas bordas a primeira ficava
 * 100% opaca com ecos atrás (logo e texto "duplicados" nas saídas). A soma dá a média certa também no transparente. Nada referencia filtro por id: o quadro sai igual em still e em vídeo.
 */
export const OBTURADOR = 0.6;
/** Cópias em grupos de 5 (5, 15 ou 25). Somar 1/5 é exato em 8 bits para o azul da marca (0, 100, 245); com 1/18, por
 *  exemplo, o arredondamento de cada cópia somava e o azul clareava durante o movimento. */
export const amostras = (dist: number, max: number, passo = 8) => {
  if (dist < 2.5) return 1;
  const n = Math.min(max, dist / passo + 1);
  return n <= 5 ? 5 : n <= 15 ? 15 : 25;
};
const SOMA: React.CSSProperties = { mixBlendMode: "plus-lighter", isolation: "isolate" };

/** Média de n cópias (múltiplo de 5) ao longo do obturador. `copia(s)`: a cópia deslocada s quadros para trás.
 *  `Tag`: "div" (HTML) ou "g" (SVG). */
export const Media: React.FC<{ n: number; Tag: "div" | "g"; copia: (s: number) => React.ReactNode }> = ({ n, Tag, copia }) => {
  const g = n / 5;
  const cheia: React.CSSProperties = Tag === "div" ? { position: "absolute", inset: 0 } : {};
  return (
    <>
      {Array.from({ length: g }, (_, a) => (
        <Tag key={a} style={{ ...cheia, ...SOMA, opacity: 1 / g }}>
          {Array.from({ length: 5 }, (_, k) => (
            <Tag key={k} style={{ ...cheia, ...SOMA, opacity: 0.2 }}>
              {copia(((a * 5 + k) / (n - 1)) * OBTURADOR)}
            </Tag>
          ))}
        </Tag>
      ))}
    </>
  );
};

export const Rastro: React.FC<{
  /** deslocamento deste quadro em relação ao anterior (px), na direção do movimento */
  dx: number;
  dy: number;
  max?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ dx, dy, max = 25, style, children }) => {
  const dist = Math.hypot(dx, dy);
  const n = amostras(dist, max);
  const base: React.CSSProperties = { position: "absolute", inset: 0, ...style };
  if (n === 1) return <div style={base}>{children}</div>;
  const sigma = Math.min(14, ((dist * OBTURADOR) / (n - 1)) * 0.5);
  return (
    <div style={base}>
      <div style={{ position: "absolute", inset: 0, isolation: "isolate", filter: sigma > 0.4 ? `blur(${sigma.toFixed(1)}px)` : undefined }}>
        <Media
          n={n}
          Tag="div"
          copia={(s) => <div style={{ position: "absolute", inset: 0, transform: `translate(${(-dx * s).toFixed(2)}px, ${(-dy * s).toFixed(2)}px)` }}>{children}</div>}
        />
      </div>
    </div>
  );
};
