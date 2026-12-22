import React from "react";
import { Colagem, type Janela } from "./Colagem";
import { MATERIAS, type Materia } from "./Familias";
import { RECORTES_34 } from "./TelaFigma";

/*
 * Rodada 14/12: as cenas de matérias viram colagem com pan contínuo, como Campanhas (14) e Feiras (27):
 *   - 34M: as 2 matérias do ranking de fintechs + fotos dos eventos internos (midia/cena34);
 *   - MID: 46 + 47 juntas (8 matérias) + fotos do IPO (midia/ipo). O tempo de leitura é o mesmo de antes:
 *     cada card fica inteiro na tela por ~3,5 s; os cards andam com a câmera (sem parar) e as fotos em volta,
 *     em profundidades diferentes (as de fundo e de frente levemente fora de foco, exceção já aprovada).
 * Posições = tela no meio do filme (a câmera vai de −pan/2 a +pan/2). Fotos reduzidas para 1800 px.
 */

const M = "projects/retrospectiva-2026/midia/";
const foto = (pasta: string, n: string, x: number, y: number, w: number, z: number, prop = 2 / 3, foco?: string): Janela => ({
  tipo: "foto", src: `${M}${pasta}/${n}.jpg`, x, y, w, h: w * prop, z, foco,
});
const materia = (m: Materia, x: number, y: number, em?: number, w = 600, p = 1, vel?: number): Janela => ({ tipo: "materia", m, x, y, w, z: 1.02, p, fs: 36, em, vel });

/* ------------------------------------------------------------ 34 */
// rodada 15/12: menos "em fileira" (como Feiras/Campanhas): fotos maiores e em três planos, as do meio passando
// por baixo das manchetes; as manchetes andam ainda menos (paralaxe 0,25) e as fotos seguem na mesma velocidade.
const f34 = (n: string, x: number, y: number, w: number, z: number, foco?: string) => foto("cena34", n, x, y, w, z, 2 / 3, foco);
export const PAN_34 = 700;
export const JANELAS_34: Janela[] = [
  // fundo (fora de foco)
  f34("CAN_2807", 960, 110, 560, 0.75),
  f34("tdd_2025-216", 1010, 1000, 560, 0.75),
  f34("tdd_2025-234", -180, 990, 560, 0.75),
  f34("CAN_2922", 2140, 120, 560, 0.75),
  // meio
  f34("tdd_2025-160", -160, 300, 600, 1),
  f34("CAN_2859", 160, 810, 600, 1, "50% 30%"),
  f34("tdd_2025-90", 990, 580, 520, 1),
  f34("tdd_2025-146", 1660, 270, 600, 1),
  f34("CAN_2717", 1880, 830, 600, 1),
  f34("tdd_2025-95", 2470, 470, 520, 1, "60% 40%"),
  f34("CAN_4498", -790, 720, 560, 1),
  // frente (fora de foco), só nos cantos
  f34("CAN_1374", -600, 110, 440, 1.3),
  // as manchetes quase não andam e ficam sempre na frente
  materia(RECORTES_34[0], 620, 400, 4, 640, 0.25),
  materia(RECORTES_34[1], 1310, 740, 12, 640, 0.25),
];

/* ------------------------------------------------------------ 46 + 47 (IPO) */
const fi = (n: string, x: number, y: number, w: number, z: number, prop = 2 / 3, foco?: string) => foto("ipo", n, x, y, w, z, prop, foco);
const RETRATO = 1.5;
export const PAN_IPO = 1900;
// rodada 15/12 (v4, ref. Nubank): profundidade. As 8 matérias entram UMA A UMA (0,2 s → 3,3 s), em três faixas
// desencontradas e tamanhos diferentes (z 0,78–1,0); cada uma anda pela própria profundidade (paralaxe 0,49–0,59,
// as maiores mais rápido). Atrás, fotos grandes e bem fora de foco (z 0,6); no meio, fotos nítidas passando por baixo.
// Posições achadas por busca e conferidas quadro a quadro: cards nunca se encostam e cada um fica inteiro ≥ 3,7 s.
const V_IPO = 1.3;
const pIPO = (z: number) => 0.5 + (z - 0.8) * 0.45;
const mi = (m: Materia, em: number, z: number, x: number, y: number): Janela => ({ tipo: "materia", m, x, y, w: 600, z, p: pIPO(z), fs: 36, em, vel: V_IPO });
export const JANELAS_IPO: Janela[] = [
  // fundo bem longe (grandes, fora de foco)
  fi("CAN_5221", -500, 330, 1150, 0.6),
  fi("CAN_8446", 650, 640, 1150, 0.6),
  fi("CAN_8236", 1750, 260, 1150, 0.6),
  fi("14-01-57", 2700, 640, 1100, 0.6, 0.75),
  fi("14-03-35_2", 1500, 1000, 1000, 0.6, 0.75),
  // meio (nítidas), passam por baixo das manchetes
  fi("13-59-30", -900, 450, 340, 1, RETRATO),
  fi("13-59-32_3", -380, 620, 480, 1),
  fi("14-03-32", 560, 560, 460, 1),
  fi("13-59-30_3", 1150, 1010, 420, 1),
  fi("14-01-54_2", 1700, 560, 480, 1),
  fi("CAN_8096", 2300, 470, 340, 1, RETRATO, "50% 40%"),
  fi("14-02-00_3", 2150, 1030, 420, 1),
  fi("CAN_8045", 1150, 70, 420, 1),
  fi("13-59-34_6", -250, 80, 360, 1, 0.75),
  fi("13-59-35_3", 2900, 160, 340, 1, 0.75),
  fi("13-59-33_3", 100, 1010, 420, 1, 0.75),
  // 46 (G1, Finsiders, Bloomberg, Forbes) e 47 (InfoMoney, Bloomberg, Brazil Journal, NeoFeed), na ordem de entrada
  mi(MATERIAS.g1, 4, 0.9, 343, 225),
  mi(MATERIAS.finsiders, 12, 1.0, 400, 892),
  mi(MATERIAS.bloombergNyse, 22, 0.78, 1114, 266),
  mi(MATERIAS.forbes, 32, 0.92, 1028, 912),
  mi(MATERIAS.infomoney, 44, 0.8, 1631, 241),
  mi(MATERIAS.bloombergConsignado, 54, 0.98, 703, 569),
  mi(MATERIAS.brazilJournal, 66, 0.8, 1310, 554),
  mi(MATERIAS.neofeed, 78, 0.9, 1609, 903),
];

/* VS06 v2 (bloco 06 com 14 s): diagramação nova, achada por busca (scratchpad sim/ipo.py) e conferida quadro a quadro.
 * Pedido de 15/12: no fim não pode sobrar buraco; matérias e fotos intercaladas, mais aleatórias, com fotos nítidas e
 * maiores. As fotos do meio ganham paralaxe própria (0,6–0,76: andam um pouco mais que as matérias, 0,49–0,59), então a
 * composição se mantém e só ganha profundidade. Cards nunca se encostam; cada um fica inteiro na tela de 5,5 a 10,8 s;
 * as matérias entram a cada 1 s. Atrás, as mesmas fotos grandes fora de foco da v4. */
const fiV6 = (n: string, x: number, y: number, w: number, p: number, prop: number): Janela => ({ tipo: "foto", src: `${M}ipo/${n}.jpg`, x, y, w, h: w * prop, z: 1, p });
const miV6 = (m: Materia, em: number, z: number, x: number, y: number): Janela => ({ tipo: "materia", m, x, y, w: 600, z, p: pIPO(z), fs: 36, em, vel: 1 });
export const JANELAS_IPO_V6: Janela[] = [
  fi("CAN_5221", -500, 330, 1150, 0.6),
  fi("CAN_8446", 650, 640, 1150, 0.6),
  fi("CAN_8236", 1750, 260, 1150, 0.6),
  fi("14-01-57", 2700, 640, 1100, 0.6, 0.75),
  fi("14-02-00_4", 1500, 1000, 1000, 0.6, 0.75),
  fiV6("14-03-32", 6, 468, 661, 0.60, 9 / 16),
  fiV6("13-59-32_3", 2017, 206, 754, 0.60, 2 / 3),
  fiV6("14-01-54_2", -30, 940, 760, 0.62, 2 / 3),
  fiV6("CAN_8045", -183, 80, 492, 0.75, 2 / 3),
  fiV6("14-03-35_2", 1112, 971, 760, 0.63, 0.75),
  fiV6("CAN_8096", 1188, 144, 540, 0.62, RETRATO),
  fiV6("13-59-30", 2137, 901, 533, 0.60, RETRATO),
  miV6(MATERIAS.g1, 6, 0.99, 621, 537),
  miV6(MATERIAS.finsiders, 30, 0.98, 435, 876),
  miV6(MATERIAS.bloombergNyse, 54, 0.80, 318, 186),
  miV6(MATERIAS.forbes, 78, 0.81, 844, 183),
  miV6(MATERIAS.infomoney, 102, 0.80, 1065, 873),
  miV6(MATERIAS.bloombergConsignado, 126, 0.95, 1494, 178),
  miV6(MATERIAS.brazilJournal, 150, 0.80, 1598, 915),
  miV6(MATERIAS.neofeed, 174, 0.99, 1665, 540),
];

/** VS06: o bloco 06 tem 13,6 s (era 6,8 s). Mesmo desenho aprovado na v4, só esticado no tempo: o pan percorre a mesma
 *  distância na duração toda (fica mais lento), as matérias entram com o mesmo espaçamento relativo e digitam em ritmo normal. */
export const janelasIPO = (dur: number): Janela[] => {
  if (dur >= 300) return JANELAS_IPO_V6;
  const k = Math.max(1, dur / 174);
  return k === 1 ? JANELAS_IPO : JANELAS_IPO.map((j) => (j.tipo === "materia" ? { ...j, em: (j.em ?? 0) * k, vel: 1 } : j));
};

export const Colagem34: React.FC<{ dur?: number }> = ({ dur = 144 }) => <Colagem janelas={JANELAS_34} dur={dur} pan={PAN_34} />;
export const ColagemIPO: React.FC<{ dur?: number }> = ({ dur = 174 }) => <Colagem janelas={JANELAS_IPO} dur={dur} pan={PAN_IPO} />;
