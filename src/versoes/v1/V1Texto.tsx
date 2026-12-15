import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { cor } from "../../brand/theme";
import { fontFamily } from "../../fonts";
import { Logo } from "../../brand/Logo";
import { BrandShape, ShapeName } from "../../brand/BrandShape";
import { conflitos, GrafismoSpec, ZonaLivre } from "../../brand/grafismos";
import { CamadaGrafismos } from "../../motion/CamadaGrafismos";
import { PalavrasReveal } from "../../motion/PalavrasReveal";
import { clamp, easeEntra } from "../../components/contagem/base";
import type { Conteudo } from "../../dados";

/*
 * V1 · telas só de texto + grafismos (MSJ dez/2026).
 * Mesma grade da V1: relógio fixo à esquerda, logo agi no topo, conteúdo no
 * slot da direita (x = 660). O texto entra palavra a palavra, bloco a bloco,
 * na ordem da redação; o negrito da redação vira Bold, o resto Regular.
 * Os grafismos ficam na faixa direita e nos cantos, validados pelo
 * CamadaGrafismos (o render falha se invadirem texto, relógio ou outra forma).
 */

type C = Extract<Conteudo, { tipo: "texto" }>;

const X = 660;
/** Relógio fixo da V1 (meio-esquerda) e logo agi (topo-esquerda): nenhuma forma entra. */
const ZONAS_FIXAS: ZonaLivre[] = [{ id: "relogio", x: 96, y: 450, largura: 420, altura: 180 }];

type Estilo = { tamanho: number; peso: number; linha: number; cor?: string; espaco: number };
const ESTILO: Record<string, Estilo> = {
  bold: { tamanho: 60, peso: 700, linha: 1.12, espaco: 40 },
  regular: { tamanho: 40, peso: 400, linha: 1.28, espaco: 40 },
  // verde padrão #77DF40 a pedido do usuário (2026-12-15), em tamanho de título
  fechamento: { tamanho: 128, peso: 400, linha: 1, cor: cor.verde, espaco: 56 },
  cta: { tamanho: 36, peso: 400, linha: 1.28, espaco: 44 },
};

/** Centro vertical da grade = centro do relógio fixo. */
const CENTRO_Y = 540;
/** Zona do texto centrada no relógio (altura conservadora de cada layout). */
const zonaCentrada = (largura: number, altura: number): ZonaLivre => ({ id: "texto", x: X, y: CENTRO_Y - altura / 2, largura, altura });

type Layout = {
  largura: number;
  /** Retângulo ocupado pelo texto (para a checagem dos grafismos). */
  zona: ZonaLivre;
  formas: GrafismoSpec[];
};

const LAYOUT: Record<string, Layout> = {
  minuto: {
    largura: 860,
    zona: zonaCentrada(860, 520),
    formas: [
      { id: "outline-topo", nome: "quadrilateral-05", x: 1640, y: -150, largura: 420, cor: cor.verde, modo: "outline", rotacao: 18, sangra: true, delayFrames: 4 },
      { id: "base", nome: "pentagon-03", x: 1270, y: 880, largura: 620, cor: cor.azulMedio, rotacao: 141, sangra: true, delayFrames: 8 },
      { id: "acento", nome: "triangle-10", x: 1700, y: 640, largura: 64, cor: cor.amarelo, rotacao: 252, delayFrames: 14, fase: 0.4 },
    ],
  },
  festas: {
    largura: 820,
    zona: zonaCentrada(820, 560),
    formas: [],
  },
  cursos: {
    largura: 900,
    zona: zonaCentrada(900, 540),
    formas: [
      { id: "canto", nome: "quadrilateral-12", x: 1580, y: -330, largura: 560, cor: cor.azulMedio, rotacao: 200, sangra: true, delayFrames: 4 },
      { id: "outline-base", nome: "pentagon-06", x: 1500, y: 820, largura: 520, cor: cor.branco, modo: "outline", rotacao: 30, sangra: true, delayFrames: 8 },
      { id: "acento", nome: "quadrilateral-16", x: 1720, y: 520, largura: 90, cor: cor.verde, rotacao: 9, delayFrames: 14, fase: 0.6 },
    ],
  },
};

/** Logo pedido na redação e ainda sem arquivo: caixa tracejada só para o storyboard. */
const LogoPendente: React.FC<{ chave: string }> = ({ chave }) => (
  <div
    style={{
      height: 96,
      width: 360,
      border: `3px dashed ${cor.branco}`,
      borderRadius: 14,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: cor.branco,
      fontSize: 20,
      opacity: 0.8,
    }}
  >
    [ {chave} · pendente ]
  </div>
);

/**
 * CTA (ajuste do usuário, 2026-12-15): box amarelo com o início da frase
 * ("Acesse uni.agi.com.br") em azul escuro (contraste aprovado sobre amarelo);
 * o resto da frase continua embaixo, na largura do box. Texto intacto.
 */
const Cta: React.FC<{ texto: string; cta: string; delay: number; e: Estilo }> = ({ texto, cta, delay, e }) => {
  const f = useCurrentFrame();
  const resto = texto.slice(cta.length).trim();
  const v = easeEntra(interpolate(f, [delay, delay + 16], [0, 1], clamp));
  return (
    <div style={{ display: "inline-flex", flexDirection: "column" }}>
      <div
        style={{
          backgroundColor: cor.amarelo,
          color: cor.azulEscuro,
          borderRadius: 14,
          padding: "20px 34px 22px",
          fontSize: 44,
          fontWeight: 600,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
          clipPath: `inset(0 ${(1 - v) * 100}% 0 0 round 14px)`,
        }}
      >
        <PalavrasReveal trechos={[{ texto: cta, peso: 600 }]} delay={delay + 6} passo={3} />
      </div>
      {resto && (
        <div style={{ width: 0, minWidth: "100%", marginTop: 24, fontSize: e.tamanho, lineHeight: e.linha }}>
          <PalavrasReveal trechos={[{ texto: resto, peso: e.peso }]} delay={delay + 18} passo={3} />
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- celebração
/**
 * "Explosão" celebrativa (pedido da redação, sem emoji): formas oficiais
 * pequenas saem de um ponto à direita do "Boas festas!", giram e assentam em
 * posições fixas validadas pela regra de não sobreposição. Depois respiram
 * com um wiggle sutil.
 */
type Confete = { nome: ShapeName; x: number; y: number; largura: number; cor: string; rotacao: number };
const CONFETES: Confete[] = [
  { nome: "triangle-06", x: 1560, y: 560, largura: 46, cor: cor.amarelo, rotacao: 20 },
  { nome: "quadrilateral-16", x: 1660, y: 470, largura: 70, cor: cor.verde, rotacao: 40 },
  { nome: "triangle-10", x: 1790, y: 560, largura: 54, cor: cor.branco, rotacao: 200 },
  { nome: "pentagon-05", x: 1700, y: 650, largura: 88, cor: cor.azulMedio, rotacao: 12 },
  { nome: "triangle-02", x: 1580, y: 690, largura: 40, cor: cor.verdeClaro, rotacao: 310 },
  { nome: "quadrilateral-22", x: 1830, y: 760, largura: 44, cor: cor.amarelo, rotacao: 120 },
  { nome: "triangle-08", x: 1610, y: 840, largura: 36, cor: cor.branco, rotacao: 80 },
  { nome: "quadrilateral-07", x: 1720, y: 870, largura: 76, cor: cor.verde, rotacao: 330 },
  { nome: "triangle-03", x: 1820, y: 940, largura: 38, cor: cor.verdeClaro, rotacao: 160 },
  { nome: "quadrilateral-17", x: 1560, y: 960, largura: 44, cor: cor.amarelo, rotacao: 250 },
  { nome: "triangle-05", x: 1830, y: 400, largura: 40, cor: cor.verdeClaro, rotacao: 60 },
];

const Celebracao: React.FC<{ origem: { x: number; y: number }; delay: number; zona: ZonaLivre }> = ({ origem, delay, zona }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const specs: GrafismoSpec[] = CONFETES.map((c, i) => ({ id: `confete-${i}`, ...c }));
  const erros = conflitos(specs, [zona, ...ZONAS_FIXAS]);
  if (erros.length) throw new Error(`[celebração] formas sobrepostas (proibido pelo Brandbook): ${erros.join(", ")}`);
  return (
    <>
      {CONFETES.map((c, i) => {
        const d = delay + [0, 1, 2, 1, 0, 3, 2, 4, 3, 5, 1][i];
        const v = easeEntra(interpolate(f, [d, d + 20], [0, 1], clamp));
        // overshoot curto: passa um pouco do lugar e volta (energia de estouro)
        const passa = interpolate(f, [d + 12, d + 20, d + 30], [0, 0.06, 0], clamp);
        const k = v + passa;
        const sd = { w: c.largura };
        const cx = origem.x + (c.x + sd.w / 2 - origem.x) * k;
        const cy = origem.y + (c.y + sd.w / 2 - origem.y) * k;
        const t = f / fps;
        const vivo = interpolate(f, [d + 30, d + 50], [0, 1], clamp);
        const wig = vivo * 4 * Math.sin(2 * Math.PI * (t / 3.2 + i * 0.37));
        return (
          <div
            key={i}
            data-camada={`confete ${i} · ${c.nome}`}
            style={{
              position: "absolute",
              left: cx - sd.w / 2,
              top: cy - sd.w / 2,
              scale: String(interpolate(v, [0, 0.4, 1], [0, 1.15, 1])),
              rotate: `${(1 - v) * -220 + wig}deg`,
            }}
          >
            <BrandShape nome={c.nome} largura={c.largura} cor={c.cor} rotacao={c.rotacao} />
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- tela
export const TelaTextoV1: React.FC<{ c: C }> = ({ c }) => {
  const L = LAYOUT[c.variante] ?? LAYOUT.cursos;
  // cada bloco começa quando o anterior está quase todo na tela
  let atraso = c.logo || c.logoPendente ? 16 : 6;
  const blocos = c.blocos.map((b) => {
    const e = ESTILO[b.papel ?? b.enfase];
    const palavras = b.texto.split(" ").length;
    const inicio = atraso;
    atraso += Math.min(34, 10 + palavras * 2.2) + (b.papel === "fechamento" ? 0 : 6);
    return { b, e, inicio };
  });
  const fechamento = blocos.find((x) => x.b.papel === "fechamento");
  return (
    <>
      {L.formas.length > 0 && <CamadaGrafismos tela={c.id} formas={L.formas} zonasLivres={[L.zona, ...ZONAS_FIXAS]} />}
      <div style={{ position: "absolute", left: X, top: CENTRO_Y, translate: "0 -50%", width: L.largura, fontFamily, color: cor.branco }}>
        {(c.logo || c.logoPendente) && (
          <div style={{ marginBottom: 44 }}>
            {c.logo ? <Logo arquivo={c.logo} versao="negativa" altura={130} /> : <LogoPendente chave={c.logoPendente} />}
          </div>
        )}
        {blocos.map(({ b, e, inicio }, i) => (
          <div
            key={i}
            style={{
              fontSize: e.tamanho,
              lineHeight: e.linha,
              color: e.cor,
              marginTop: i === 0 ? 0 : e.espaco,
              letterSpacing: b.papel === "fechamento" ? "-0.01em" : undefined,
            }}
          >
            {b.papel === "cta" && b.cta ? (
              <Cta texto={b.texto} cta={b.cta} delay={inicio} e={e} />
            ) : (
              <PalavrasReveal trechos={[{ texto: b.texto, peso: e.peso }]} delay={inicio} passo={b.papel === "fechamento" ? 6 : 3} />
            )}
          </div>
        ))}
      </div>
      {c.celebracao && fechamento && <Celebracao origem={{ x: 1500, y: 740 }} delay={fechamento.inicio + 10} zona={L.zona} />}
    </>
  );
};
