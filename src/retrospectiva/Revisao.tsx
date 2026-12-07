import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { cor } from "../brand/theme";
import { Icone } from "../brand/Icone";
import { fontFamily } from "../fonts";
import { Cabecalho, Ilustra19, LogoVeiculo, MATERIAS, Materia, MoscaF, Wordmark } from "./Familias";
import { GRAFICOS, Grafico } from "./Graficos";
import { GRAZI, MARINA, Painel, ret } from "./Hibrida";
import { fileira, VAO } from "./Modulo";
import { Camera, FOCO_BRASIL, Ilustra05, Ilustra05Lojas, Ilustra19Acende, Ilustra28, Ilustra35, RECORTE_02 } from "./Motion";
import { contar, Desliza, Entra, est, prog, Surge, useT } from "./Movimento";
import { AReceber, Fundo, SETA_CIMA, SETA_DIR, W, X } from "./Storyboard";

/*
 * Retrospectiva 2026 · REVISÃO DE LAYOUT pós-sinc (VS02, 2026-12-05).
 * Telas refeitas a partir dos comentários do time sobre a prévia:
 *   - JANELA: a fala encolhe para uma janela (card arredondado) no cinza claro antes de todo lettering,
 *     como no "Welcome to Nu"; a mesma janela traz a fala de volta depois das transições cheias.
 *   - FAIXAS nos números (11, 21, 23, 26): faixas de borda diagonal sobem em cascata, uma por valor.
 *   - PALAVRA QUE SE DIVIDE (39): "de 90" e "para 15 dias" se afastam.
 *   - TAGS QUE SE ACUMULAM (32): as agências entram uma a uma, como pílulas.
 *   - REPORTAGENS (34, 46, 47): todas as matérias aparecem em cards empilhados, abertos.
 *   - TRANSIÇÕES CHEIAS (05, 19, 28, 35): as faixas cobrem a tela inteira (sem a fala por cima).
 * Copy: só o que já estava no roteiro técnico final. Nada inventado.
 */

/* ------------------------------------------------------------------ JANELA */

export const JANELA = { x: 520, y: 292, w: 880, h: 495, r: 30 };

/** Fala em janela: estado parado entre a fala em tela cheia e o lettering que empurra a janela para cima. */
export const Janela: React.FC<{ src: string; foco?: [number, number] }> = ({ src, foco = [0.5, 0.3] }) => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={ret(JANELA.x, JANELA.y, JANELA.w, JANELA.h)} r={JANELA.r} src={src} foco={foco} />
    <MoscaF />
  </AbsoluteFill>
);
const JanelaMarina: React.FC = () => <Janela src={MARINA} />;
const JanelaGrazi: React.FC = () => <Janela src={GRAZI} />;

/* ------------------------------------------------------- FAIXAS NOS NÚMEROS */

/** Inclinação das faixas: a borda de cima desce 50px da direita para a esquerda (igual à faixa 07/12). */
const INCL = 50;
const FX = { topo: [330, 560, 790] as const };
const faixaPts = (yE: number): [number, number][] => [[0, yE], [W, yE - INCL], [W, 1080], [0, 1080]];

const Linha: React.FC<{ y: number; h: number; ano: string; valor: string; unidade?: string; c: string; em: number }> = ({ y, h, ano, valor, unidade, c, em }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", left: X, top: y, height: h, display: "flex", alignItems: "center", gap: 48, fontFamily, color: c, ...est(t, em, 40) }}>
      <span style={{ width: 200, fontSize: 64, fontWeight: 500, lineHeight: 1 }}>{ano}</span>
      <span style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
        <span style={{ fontSize: 180, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{contar(valor, prog(t, em, 26))}</span>
        {unidade ? <span style={{ fontSize: 64, fontWeight: 500 }}>{unidade}</span> : null}
      </span>
    </div>
  );
};

/** Número em faixas: título no cinza; 2025 na faixa branca, 2026 na azul, crescimento na azul-escura. */
export const FaixasNumero: React.FC<{ g: Grafico }> = ({ g }) => {
  const t = useT();
  const titulo = g.titulo.replace("|", " ");
  // centro vertical de cada faixa visível (a faixa seguinte cobre a de baixo)
  const meio = (i: number) => FX.topo[i] - INCL / 2;
  const alt = (i: number) => (i < 2 ? FX.topo[i + 1] - FX.topo[i] : 1080 - FX.topo[i]);
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Entra em={0}>
        <div style={{ position: "absolute", left: X, top: 150, fontFamily, fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em", color: cor.azul }}>{titulo}</div>
      </Entra>
      {[cor.branco, cor.azul, cor.azulEscuro].map((c, i) => (
        <Entra key={c} em={4 + [0, 4, 7][i]} dist={760 - FX.topo[i] + 400}>
          <Painel pts={faixaPts(FX.topo[i])} r={0} c={c} />
        </Entra>
      ))}
      <Linha y={meio(0)} h={alt(0)} ano="2025" valor={g.de.texto} unidade={g.de.unidade} c={cor.azul} em={16} />
      <Linha y={meio(1)} h={alt(1)} ano="2026" valor={g.para.texto} unidade={g.para.unidade} c={cor.branco} em={20} />
      <div style={{ position: "absolute", left: X, top: meio(2), height: alt(2) - (g.rodape ? 70 : 0), display: "flex", alignItems: "center", gap: 24, fontFamily, color: cor.branco, ...est(t, 26, 40) }}>
        <span style={{ width: 200 - 24 }} />
        <Icone arquivo={SETA_CIMA} cor={cor.verde} tamanho={130} />
        <span style={{ fontSize: 180, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{contar(g.cresc, prog(t, 26, 26))}</span>
      </div>
      {g.rodape ? (
        <div style={{ position: "absolute", left: X, top: 1000, fontFamily, fontSize: 24, color: cor.branco, ...est(t, 34) }}>{g.rodape}</div>
      ) : null}
      <MoscaF />
    </AbsoluteFill>
  );
};
const gr = (c: string) => GRAFICOS.find((x) => x.cena === c)!;
const R11: React.FC = () => <FaixasNumero g={gr("11")} />;
const R21: React.FC = () => <FaixasNumero g={gr("21")} />;
const R23: React.FC = () => <FaixasNumero g={gr("23")} />;
const R26: React.FC = () => <FaixasNumero g={gr("26")} />;

/* ------------------------------------------------- PALAVRA QUE SE DIVIDE (39) */

const R39: React.FC = () => {
  const t = useT();
  const abre = prog(t, 30, 18);
  const afasta = 90 * abre; // "de 90" e "para 15 dias" se afastam do centro e a seta surge no vão
  const NUM = 230;
  const PEQ = 96;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Entra em={0}>
        <div style={{ position: "absolute", left: 0, top: 150, width: W, textAlign: "center" }}>
          <Wordmark inicio="Agi" fim="Flow" tam={170} />
        </div>
      </Entra>
      <Entra em={8}>
        <div style={{ position: "absolute", left: 0, top: 400, width: W, textAlign: "center", fontFamily, fontSize: 64, fontWeight: 500, color: cor.azul }}>pode acelerar o tempo de entregas</div>
      </Entra>
      <div style={{ position: "absolute", left: 0, top: 540, width: W, height: NUM * 1.1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, color: cor.azul, ...est(t, 16, 40) }}>
        <span style={{ display: "flex", alignItems: "baseline", gap: 24, translate: `${-afasta}px 0` }}>
          <span style={{ fontSize: PEQ, fontWeight: 500 }}>de</span>
          <span style={{ fontSize: NUM, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1 }}>90</span>
        </span>
        <span style={{ width: 2 * afasta + 60, display: "flex", justifyContent: "center", opacity: abre }}>
          <Icone arquivo={SETA_DIR} cor={cor.verde} tamanho={120} />
        </span>
        <span style={{ display: "flex", alignItems: "baseline", gap: 24, translate: `${afasta}px 0` }}>
          <span style={{ fontSize: PEQ, fontWeight: 500 }}>para</span>
          <span style={{ fontSize: NUM, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>15</span>
          <span style={{ fontSize: PEQ, fontWeight: 500 }}>dias</span>
        </span>
      </div>
      <MoscaF />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ TAGS QUE SE ACUMULAM (32) */

const AGENCIAS = ["Fitch Ratings", "Moody's Local", "S&P Global"];
const R32: React.FC = () => {
  const t = useT();
  const h = 120;
  const larg = [430, 440, 380];
  const total = larg.reduce((a, b) => a + b, 0) + 2 * VAO;
  let x = (W - total) / 2;
  const itens = larg.map((w) => {
    const it = { x, w };
    x += w + VAO;
    return it;
  });
  const pills = fileira(itens, 760, h);
  const CORES = [cor.azul, cor.azulMedio, cor.azulEscuro];
  const box = { w: 520, h: 300 };
  const grupo = 400 + 140 + box.w;
  const gx = (W - grupo) / 2;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Entra em={0}><Cabecalho>Ratings</Cabecalho></Entra>
      <div style={{ position: "absolute", left: gx, top: 330, width: 400, height: box.h, display: "flex", alignItems: "center", justifyContent: "flex-end", fontFamily, fontSize: 220, fontWeight: 300, color: cor.azul, lineHeight: 1, ...est(t, 4, 40) }}>AA-</div>
      <div style={{ position: "absolute", left: gx + 400, top: 330, width: 140, height: box.h, display: "flex", alignItems: "center", justifyContent: "center", ...est(t, 12) }}>
        <Icone arquivo={SETA_DIR} cor={cor.verde} tamanho={100} />
      </div>
      <Surge em={14} cx={gx + 540 + box.w / 2} cy={330 + box.h / 2}>
        <Painel pts={ret(gx + 540, 330, box.w, box.h)} r={30} c={cor.azul} />
        <div style={{ position: "absolute", left: gx + 540, top: 330, width: box.w, height: box.h, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: 220, fontWeight: 800, color: cor.branco, lineHeight: 1 }}>AA</div>
      </Surge>
      {/* as agências se acumulam, uma por batida; a fileira recentraliza a cada entrada */}
      {AGENCIAS.map((a, i) => (
        <Surge key={a} em={24 + i * 8} cx={itens[i].x + itens[i].w / 2} cy={760 + h / 2}>
          <Painel pts={pills[i]} c={CORES[i]} />
          <div style={{ position: "absolute", left: itens[i].x, top: 760, width: itens[i].w, height: h, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: 52, fontWeight: 700, color: cor.branco }}>{a}</div>
        </Surge>
      ))}
      <MoscaF />
    </AbsoluteFill>
  );
};

/* ----------------------------------------------- REPORTAGENS (34, 46, 47) */

const COL = { x: 960, w: 820 };

/** Card de matéria aberto, compacto: logo/veículo em cima, manchete embaixo. */
const CardCompacto: React.FC<{ m: Materia; y: number; h: number; em: number }> = ({ m, y, h, em }) => (
  <Surge em={em} cx={COL.x + COL.w / 2} cy={y + h / 2}>
    <Painel pts={ret(COL.x, y, COL.w, h)} c={cor.branco} />
    <div style={{ position: "absolute", left: COL.x + 40, top: y + 26, height: 48, display: "flex", alignItems: "center" }}>
      <LogoVeiculo m={m} max={40} />
    </div>
    <div style={{ position: "absolute", left: COL.x + 40, top: y + 88, width: COL.w - 80, fontFamily, fontSize: 30, fontWeight: 700, lineHeight: 1.16, color: cor.azulEscuro }}>{m.headline}</div>
  </Surge>
);

/** Frase do roteiro à esquerda (entra palavra por palavra) e as matérias em cards empilhados à direita. */
const FraseEsq: React.FC<{ frase: string; y?: number }> = ({ frase, y = 400 }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", left: X, top: y, width: 700, fontFamily, fontSize: 80, fontWeight: 700, lineHeight: 1.06, color: cor.azul }}>
      {frase.split(" ").map((p, i) => (
        <span key={i} style={{ display: "inline-block", marginRight: "0.24em", ...est(t, i * 3, 40) }}>{p}</span>
      ))}
    </div>
  );
};

const Reportagens: React.FC<{ frase: string; itens: Materia[] }> = ({ frase, itens }) => {
  const H_CARD = itens.length > 3 ? 168 : 230;
  const total = itens.length * H_CARD + (itens.length - 1) * VAO;
  const y0 = (1080 - total) / 2 + 20;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <FraseEsq frase={frase} y={540 - 130} />
      {itens.map((m, i) => (
        <CardCompacto key={m.veiculo + i} m={m} y={y0 + i * (H_CARD + VAO)} h={H_CARD} em={10 + i * 6} />
      ))}
      <MoscaF />
    </AbsoluteFill>
  );
};
const R46: React.FC = () => (
  <Reportagens frase="pelos principais investidores do mundo," itens={[MATERIAS.g1, MATERIAS.bloombergNyse, MATERIAS.finsiders, MATERIAS.forbes, MATERIAS.infomoney]} />
);
const R47: React.FC = () => (
  <Reportagens frase="além da comprovação da solidez da nossa governança." itens={[MATERIAS.bloombergConsignado, MATERIAS.brazilJournal, MATERIAS.neofeed]} />
);

/** 34: mesma linguagem das reportagens; recorte 01 segue a receber (manchete não confirmada). */
const R34: React.FC = () => {
  const r1 = { y: 110, h: 200 };
  const r2 = { y: r1.y + r1.h + VAO, h: 640 };
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <FraseEsq frase="se conquista, evolui e fica marcado ao redor do mundo." y={540 - 130} />
      <Surge em={10} cx={COL.x + COL.w / 2} cy={r1.y + r1.h / 2}>
        <Painel pts={ret(COL.x, r1.y, COL.w, r1.h)} c={cor.branco}>
          <div style={{ position: "absolute", left: COL.x, top: r1.y, width: COL.w, height: r1.h }}>
            <AReceber texto="recorte 01 · manchete · a receber" c={cor.azul} />
          </div>
        </Painel>
      </Surge>
      <Surge em={16} cx={COL.x + COL.w / 2} cy={r2.y + r2.h / 2}>
        <Painel pts={ret(COL.x, r2.y, COL.w, r2.h)} c={cor.branco} />
        <div style={{ position: "absolute", left: COL.x + 40, top: r2.y + 34, width: COL.w - 80, fontFamily, color: cor.azulEscuro }}>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#111111", marginBottom: 20 }}>{RECORTE_02.veiculo}</div>
          {RECORTE_02.paragrafos.map((p) => (
            <p key={p.slice(0, 12)} style={{ margin: "0 0 16px", fontSize: 25, fontWeight: 400, lineHeight: 1.34 }}>{p}</p>
          ))}
        </div>
      </Surge>
      <MoscaF />
    </AbsoluteFill>
  );
};

/* --------------------------------------------- TRANSIÇÕES EM TELA CHEIA */

/** As três faixas (azul, verde, branca) sobem em cascata e cobrem a tela inteira; a ilustração fica no branco
 *  e a mosca negativa fica no azul do topo. */
export const TransicaoCheia: React.FC<{ children?: React.ReactNode; sobe?: number; recorta?: boolean }> = ({ children, sobe = 130, recorta }) => (
  <AbsoluteFill>
    {/* sem fade: só deslocamento, como as faixas das vinhetas */}
    <Desliza em={0} dy={1080} dur={18}>
      <Painel pts={ret(0, 0, W, 1080)} r={0} c={cor.azul} />
    </Desliza>
    <Desliza em={4} dy={1080} dur={18}>
      <Painel pts={[[0, 196], [W, 150], [W, 1080], [0, 1080]]} r={0} c={cor.verde} />
    </Desliza>
    <Desliza em={7} dy={1080} dur={18}>
      <Painel pts={[[0, 260], [W, 214], [W, 1080], [0, 1080]]} r={0} c={cor.branco} />
    </Desliza>
    {/* as ilustrações foram desenhadas para a área branca da transição antiga; sobem para o centro da nova */}
    <AbsoluteFill style={{ translate: `0 ${-sobe}px`, clipPath: recorta ? `polygon(0 ${260 + sobe}px, ${W}px ${214 + sobe}px, ${W}px ${1080 + sobe}px, 0 ${1080 + sobe}px)` : undefined }}>
      {children}
    </AbsoluteFill>
    <MoscaF neg />
  </AbsoluteFill>
);
/* revisão 3: câmera nas transições — começa fechada num detalhe e abre até o conjunto */
// 05: fechada na primeira loja, abre enquanto a fileira se forma e as lojas se juntam
export const R05: React.FC = () => <TransicaoCheia recorta><Camera foco={[520, 760]} de={2.2} em={10} dur={50}><Ilustra05 /></Camera></TransicaoCheia>;
// 19: fechada no miolo do mapa, onde os primeiros bonecos acendem, e abre até o Brasil inteiro
export const R19: React.FC = () => <TransicaoCheia recorta><Camera foco={[970, 700]} de={2.6} em={14} dur={64}><Ilustra19 /></Camera></TransicaoCheia>;
// 28: fechada no Brasil, abre até o mundo enquanto os cacos acendem
export const R28: React.FC = () => <TransicaoCheia recorta><Camera foco={FOCO_BRASIL} de={3.4} em={22} dur={84} centro={[960, 798]}><Ilustra28 /></Camera></TransicaoCheia>;
/* rodada 4: transições no padrão das telas — fundo cinza claro (do bloco), sem as faixas; só a ilustração com câmera */
const Limpa: React.FC<{ children: React.ReactNode; sobe?: number }> = ({ children, sobe = 130 }) => (
  <AbsoluteFill style={{ translate: `0 ${-sobe}px` }}>{children}</AbsoluteFill>
);
export const R05L: React.FC = () => <Ilustra05Lojas />;
// adiantadas 14 quadros: a ilustração já nasce enquanto a tela anterior termina de sair (sem quadro vazio)
// rodada 5: o Brasil acende com impulso de câmera e os bonequinhos pipocam (Ilustra19Acende)
export const R19L: React.FC = () => <Sequence from={-6}><Ilustra19Acende /></Sequence>;
export const R28L: React.FC = () => <Sequence from={-14}><Limpa><Camera foco={FOCO_BRASIL} de={3.4} em={22} dur={84} centro={[960, 798]}><Ilustra28 /></Camera></Limpa></Sequence>;
const R35: React.FC = () => <TransicaoCheia><Ilustra35 /></TransicaoCheia>;

/* ------------------------------------------------------------------ lista */

export type TelaR = { id: string; nome: string; C: React.FC; obs: string };
export const TELAS_R: TelaR[] = [
  { id: "J-Marina", nome: "Janela · Marina", C: JanelaMarina, obs: "Fala encolhe para a janela antes do lettering (11, 34, 37)." },
  { id: "J-Grazi", nome: "Janela · Grazi", C: JanelaGrazi, obs: "Fala encolhe para a janela antes do lettering (07, 21, 46)." },
  { id: "05", nome: "Transição cheia · lojas", C: R05, obs: "Tela cheia; volta para a fala em janela." },
  { id: "11", nome: "Clientes ativos · faixas", C: R11, obs: "Era gráfico de colunas; agora faixas em cascata." },
  { id: "19", nome: "Transição cheia · mapa do Brasil", C: R19, obs: "Sem lugar na VS02 hoje." },
  { id: "21", nome: "eNPS · faixas", C: R21, obs: "Era gráfico de colunas; agora faixas em cascata." },
  { id: "23", nome: "Treinamentos · faixas", C: R23, obs: "Era gráfico de colunas; agora faixas em cascata." },
  { id: "26", nome: "Promoções · faixas", C: R26, obs: "Era gráfico de colunas; agora faixas em cascata." },
  { id: "28", nome: "Transição cheia · mapa-múndi", C: R28, obs: "Tela cheia; volta para a fala em janela." },
  { id: "32", nome: "Ratings · tags que se acumulam", C: R32, obs: "Era tabela; agora AA- → AA com as agências em pílulas." },
  { id: "34", nome: "Recortes · cards de reportagem", C: R34, obs: "Frase palavra por palavra; recorte 01 a receber." },
  { id: "35", nome: "Transição cheia · agente", C: R35, obs: "Tela cheia; volta para a fala em janela." },
  { id: "39", nome: "AgiFlow · palavra que se divide", C: R39, obs: "\"de 90\" e \"para 15 dias\" se afastam; a seta surge no vão." },
  { id: "46", nome: "Investidores · cards de reportagem", C: R46, obs: "As cinco matérias aparecem, uma a cada 6 quadros." },
  { id: "47", nome: "Governança · cards de reportagem", C: R47, obs: "Mesma linguagem do 46." },
];
