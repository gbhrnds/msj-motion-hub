import React from "react";

/*
 * Motion blur SEM <filter> SVG (rodada VS06 v2).
 * No render paralelo o Chrome headless às vezes deixa de desenhar, num quadro solto, um elemento com filter="url(#…)"
 * (sumiu o "Databricks" no quadro 7347 do .mov; o still do mesmo quadro saía certo). Foi a mesma causa das letras que
 * sumiam no logo. Aqui o rastro é feito com cópias do próprio item ao longo do último quadro de movimento
 * (obturador 0,6), cada cópia com opacidade 1/(j+1) — a média fica igual para todas —, e um blur CSS nativo leve só
 * para fundir as cópias. Nada referencia filtro por id: o quadro sai igual em still e em vídeo.
 */
export const OBTURADOR = 0.6;
const amostras = (dist: number, max: number) => (dist < 2.5 ? 1 : Math.min(max, Math.ceil(dist / 12) + 1));

export const Rastro: React.FC<{
  /** deslocamento deste quadro em relação ao anterior (px), na direção do movimento */
  dx: number;
  dy: number;
  max?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ dx, dy, max = 10, style, children }) => {
  const dist = Math.hypot(dx, dy);
  const n = amostras(dist, max);
  const base: React.CSSProperties = { position: "absolute", inset: 0, ...style };
  if (n === 1) return <div style={base}>{children}</div>;
  const passo = (dist * OBTURADOR) / (n - 1);
  const sigma = Math.min(14, passo * 0.5);
  return (
    <div style={base}>
      <div style={{ position: "absolute", inset: 0, filter: sigma > 0.4 ? `blur(${sigma.toFixed(1)}px)` : undefined }}>
        {Array.from({ length: n }, (_, j) => {
          const s = (j / (n - 1)) * OBTURADOR;
          return (
            <div key={j} style={{ position: "absolute", inset: 0, opacity: 1 / (j + 1), transform: `translate(${(-dx * s).toFixed(2)}px, ${(-dy * s).toFixed(2)}px)` }}>
              {children}
            </div>
          );
        })}
      </div>
    </div>
  );
};
