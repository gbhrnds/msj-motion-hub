import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { cor } from "../brand/theme";
import { GRAZI, MARINA, Painel, ret } from "./Hibrida";
import { CAB, COL, ColunaCrescimento, ColunaDado, GCF, GCS, moscaCx, MOSCA_F, NPS_COL } from "./Familias";
import { MarcaCruzando } from "./Marca";
import { roundedPolygon } from "../brand/roundedPolygon";
import { Fundo, SETA_CIMA, T, X } from "./Storyboard";

/*
 * Animatic da costura "retângulo ↔ quadrado" (versão Agibank da transição da referência).
 *   fala em tela cheia → a máscara fecha até um quadrado (canto de módulo grande, 30px)
 *   → segura ~1s → os módulos do dado sobem e empurram o quadrado para fora
 *   → as barras crescem só na largura (altura fixa) → o dado sai para cima
 *   → um quadrado com a próxima fala sobe → abre até 16:9 → GC.
 * Sem fade e sem blur: tudo é máscara, escala uniforme e deslocamento vertical.
 * Pessoas: frames PROVISÓRIOS. Texto: copy da cena 08 do roteiro. Gráfico: família de colunas verticais.
 */

export const TRANSICAO_FRAMES = 210;

const sai = Easing.bezier(0.7, 0, 0.84, 0); // acelera (saídas)
const pousa = Easing.bezier(0.16, 1, 0.3, 1); // desacelera forte (entradas)
const morfa = Easing.bezier(0.76, 0, 0.24, 1); // muda de forma (in-out)

const tw = (f: number, a: number, b: number, ease = pousa) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

type Caixa = { x: number; y: number; w: number; h: number; r: number };
const CHEIA: Caixa = { x: 0, y: 0, w: 1920, h: 1080, r: 0 };
const QUAD: Caixa = { x: 680, y: 260, w: 560, h: 560, r: 30 };
const lerpCaixa = (a: Caixa, b: Caixa, p: number): Caixa => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
  w: mix(a.w, b.w, p),
  h: mix(a.h, b.h, p),
  r: mix(a.r, b.r, p),
});

/** Contorno de uma caixa (para a mosca trocar de versão exatamente na borda do vídeo). */
const contorno = (c: Caixa) => roundedPolygon(ret(c.x, c.y, c.w, c.h), c.r);

/** Texto que sobe de dentro de uma máscara (linha). */
const Sobe: React.FC<{ x: number; y: number; w: number; h: number; p: number; children: React.ReactNode }> = ({
  x,
  y,
  w,
  h,
  p,
  children,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -x, top: -y + (1 - p) * h, width: 1920, height: 1080 }}>{children}</div>
  </div>
);

export const RetTransicaoQuadrado: React.FC = () => {
  const f = useCurrentFrame();

  // 3) Marina: quadrado sobe de baixo (134–154), abre até 16:9 (166–184)
  const sobe3 = mix(900, 0, tw(f, 134, 154));
  const c3 = lerpCaixa(QUAD, CHEIA, tw(f, 166, 184, morfa));
  const marina: Caixa = { ...c3, y: c3.y + (f < 166 ? sobe3 : 0) };
  const gc = tw(f, 186, 200);

  // 2) Dado: entra de baixo (54–), barras crescem (64–92) e é EMPURRADO para cima pelo quadrado da Marina
  const VAO_EMPURRA = 40;
  const entra = (d: number) => mix(760, 0, tw(f, 54 + d, 72 + d));
  // saída em bloco rígido: acelera sozinho e, se o quadrado alcançar o rodapé, é empurrado por ele
  const RODAPE_BASE = 1015;
  const bloco = f >= 134 ? Math.min(mix(0, -1100, tw(f, 138, 154, sai)), marina.y - VAO_EMPURRA - RODAPE_BASE) : 0;
  const dy = (d: number, _base: number) => entra(d) + bloco;
  const cresce = tw(f, 64, 92);
  const conta = (v: number) => String(Math.round(v * cresce));

  // 1) Grazi: retângulo → quadrado (14–32); o título do dado sobe e EMPURRA o quadrado para fora
  const c1 = lerpCaixa(CHEIA, QUAD, tw(f, 14, 32, morfa));
  const topoDado = CAB.y + dy(0, 0);
  const extra = mix(0, -1000, tw(f, 60, 74, sai));
  const grazi: Caixa = { ...c1, y: Math.min(c1.y + extra, topoDado - VAO_EMPURRA - c1.h) };

  const pilula = tw(f, 84, 100);
  // a mosca está "dentro" do vídeo que estiver atrás dela
  const atras = f >= 160 ? marina : grazi.y + grazi.h > 0 ? grazi : null;

  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />

      {/* dado (cena 08) · família de colunas verticais */}
      {f >= 54 && f < 160 ? (
        <>
          <Sobe x={X} y={CAB.y + dy(0, 0) - 10} w={700} h={90} p={tw(f, 54, 68)}>
            <T x={X} y={CAB.y + dy(0, 0)} tam={CAB.tam} peso={500} c={cor.azul}>Total NPS</T>
          </Sobe>
          <ColunaDado i={0} c={NPS_COL[0]} max={77} p={cresce} dy={dy(3, 0)} texto={conta(72)} />
          <ColunaDado i={1} c={NPS_COL[1]} max={77} p={cresce} dy={dy(6, 0)} texto={conta(77)} />
          <ColunaCrescimento texto="7%" seta={SETA_CIMA} h={COL.alt} p={pilula} dy={dy(8, 0)} />
          <Sobe x={X} y={985 + dy(10, 0) - 4} w={600} h={40} p={tw(f, 92, 104)}>
            <T x={X} y={985 + dy(10, 0)} tam={24} c={cor.azul}>*Janeiro/25 a novembro/26</T>
          </Sobe>
        </>
      ) : null}

      {grazi.y + grazi.h > 0 ? (
        <Painel pts={ret(grazi.x, grazi.y, grazi.w, grazi.h)} r={grazi.r} src={GRAZI} foco={[0.45, 0.3]} />
      ) : null}
      {f >= 134 ? (
        <Painel pts={ret(marina.x, marina.y, marina.w, marina.h)} r={marina.r} src={MARINA} foco={[0.62, 0.3]} />
      ) : null}
      {f >= 186 ? (
        <div style={{ position: "absolute", inset: 0, clipPath: "inset(0 0 40px 0)" }}>
          <GCF {...GCS.marina} dy={(1 - gc) * 160} em={-100} />
        </div>
      ) : null}

      <MarcaCruzando altura={MOSCA_F.altura} cx={moscaCx()} cy={MOSCA_F.cy} painel={atras ? contorno(atras) : null} />
    </AbsoluteFill>
  );
};
