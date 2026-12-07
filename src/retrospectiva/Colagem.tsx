import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, spring, staticFile, useVideoConfig } from "remotion";
import { quebraBoa } from "../brand/quebraDeLinha";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { MoscaF } from "./Familias";
import { prog, useT } from "./Movimento";

/*
 * Cenas 14 e 27 · colagem (referência: colagem de imprensa do "Welcome to Nu").
 * A câmera desliza sem parar para a esquerda; cada janela está numa profundidade `z` (tamanho e paralaxe).
 * As janelas das bordas (fundo e frente) ficam levemente fora de foco — exceção aprovada em
 * brand/boas-praticas-visuais.md §6. Entrada: a janela cresce do centro com mola (sem fade);
 * saída: item a item para cima, como as demais telas de lettering.
 * Mídia fica fora do git (midia/campanhas, midia/feiras/leve).
 */

const M = "projects/retrospectiva-2026/midia/";
type Janela =
  | { tipo: "video"; src: string; desde?: number; x: number; y: number; w: number; h: number; z: number }
  | { tipo: "foto"; src: string; x: number; y: number; w: number; h: number; z: number; foco?: string }
  | { tipo: "noticia"; veiculo: string; manchete: string; x: number; y: number; w: number; z: number; p?: number; tam?: number };

/** Desfoque de profundidade: só nas camadas de fundo (z < 0.85) e de frente (z > 1.2). */
const desfoque = (z: number) => (z < 0.85 ? 5 : z > 1.2 ? 7 : 0);
const PAN = 900; // deslocamento total da câmera em z = 1

const Noticia: React.FC<{ j: Extract<Janela, { tipo: "noticia" }>; t: number; em: number }> = ({ j, t, em }) => {
  const tam = j.tam ?? 40;
  const linha = (atraso: number) => {
    const p = prog(t, em + atraso, 14);
    return { transform: `translateY(${(1 - p) * 110}%)` };
  };
  return (
    <div style={{ width: j.w, padding: "40px 44px 46px", boxSizing: "border-box", backgroundColor: cor.branco, borderRadius: 16 }}>
      <div style={{ overflow: "hidden" }}>
        <div style={{ ...linha(5), fontFamily, fontSize: 28, fontWeight: 800, color: cor.azul, lineHeight: 1.2 }}>{j.veiculo}</div>
      </div>
      <div style={{ overflow: "hidden", marginTop: 18, paddingBottom: 6 }}>
        <div style={{ ...linha(9), fontFamily, fontSize: tam, fontWeight: 700, color: cor.azulEscuro, lineHeight: 1.14 }}>{quebraBoa(j.manchete)}</div>
      </div>
    </div>
  );
};

export const Colagem: React.FC<{ janelas: Janela[]; dur: number; saiEm?: number; semFundo?: boolean }> = ({ janelas, dur, saiEm, semFundo }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const sai = saiEm ?? dur - 28;
  const passo = Math.min(1.2, 10 / janelas.length); // sai inteira em ~24 quadros, como os letterings

  // posição na tela em cada quadro (x, y no meio do filme = layout de referência)
  const pos = (j: Janela, tt: number) => {
    const c = interpolate(tt, [0, dur], [-PAN / 2, PAN / 2]);
    const p = j.tipo === "noticia" && j.p !== undefined ? j.p : j.z;
    return { x: j.x - c * p, y: j.y };
  };
  const largura = (j: Janela) => j.w * j.z;
  // cada janela entra quando fica visível (as que já estão na tela entram em cascata da esquerda para a direita)
  const emDe = (j: Janela) => {
    for (let tt = 0; tt < dur; tt++) {
      const { x } = pos(j, tt);
      if (x - largura(j) / 2 < 1920 - 60) return tt;
    }
    return dur;
  };
  const ordem = janelas.map((j, i) => ({ j, i, em: emDe(j) }));
  const iniciais = ordem.filter((o) => o.em === 0).sort((a, b) => a.j.x - b.j.x);
  iniciais.forEach((o, k) => (o.em = 4 + k * 4));
  // saída de cima para baixo, até 2 quadros entre itens
  const saiK = [...ordem].sort((a, b) => a.j.y - b.j.y).map((o) => o.i);

  return (
    <AbsoluteFill style={{ backgroundColor: semFundo ? undefined : cor.cinzaClaro, overflow: "hidden" }}>
      {[...ordem]
        .sort((a, b) => a.j.z + (a.j.tipo === "noticia" ? 0.01 : 0) - (b.j.z + (b.j.tipo === "noticia" ? 0.01 : 0))) // manchete sempre acima dos vídeos do mesmo plano
        .map(({ j, i, em }) => {
          if (t < em) return null;
          const { x, y } = pos(j, t);
          const w = largura(j);
          const h = j.tipo === "noticia" ? undefined : j.h * j.z;
          const mola = spring({ frame: t - em, fps, config: { damping: 15, stiffness: 140, mass: 0.8 } });
          const k = saiK.indexOf(i);
          const ps = interpolate(t, [sai + k * passo, sai + k * passo + 13], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.5, 0, 0.75, 0),
          });
          const dy = (1 - mola) * 90 - ps * 1300;
          const b = desfoque(j.z);
          const r = w >= 900 ? 30 : 16;
          return (
            <div
              key={i}
              style={{
                position: "absolute", left: x - w / 2, top: y - (h ?? 0) / 2, width: w,
                transform: `translateY(${dy}px) scale(${0.6 + 0.4 * mola})`,
                filter: b ? `blur(${b}px)` : undefined,
              }}
            >
              {j.tipo === "noticia" ? (
                <div style={{ transform: `translateY(-50%) scale(${j.z})`, transformOrigin: "50% 50%", width: j.w, marginLeft: (w - j.w) / 2 }}>
                  <Noticia j={j} t={t} em={em} />
                </div>
              ) : (
                <div style={{ width: w, height: h, borderRadius: r, overflow: "hidden", backgroundColor: cor.azulMedio }}>
                  {j.tipo === "video" ? (
                    <OffthreadVideo src={staticFile(j.src)} startFrom={Math.round((j.desde ?? 4) * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <Img src={staticFile(j.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: j.foco ?? "50% 50%" }} />
                  )}
                </div>
              )}
            </div>
          );
        })}
      <MoscaF />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ cena 14 */

const C = M + "campanhas/";
const filme = (src: string, x: number, y: number, w: number, z: number, desde?: number): Janela => ({ tipo: "video", src: C + src, desde, x, y, w, h: (w * 9) / 16, z });
const reel = (src: string, x: number, y: number, w: number, z: number, desde?: number): Janela => ({ tipo: "video", src: C + src, desde, x, y, w, h: (w * 16) / 9, z });
const noticia = (veiculo: string, manchete: string, x: number, y: number, z = 1, w = 600): Janela => ({ tipo: "noticia", veiculo, manchete, x, y, w, z });

/** Manchetes copiadas das matérias (enviadas pelo time em 2026-12-06), sem edição. */
export const NOTICIAS_14 = {
  meio: { veiculo: "Meio & Mensagem", manchete: "Agibank escala Simone Mendes para campanha nacional" },
  ge: { veiculo: "ge", manchete: "O Santos anunciou o Agibank como o novo patrocinador máster." },
  maquina: { veiculo: "Máquina do Esporte", manchete: "Santos e Agibank criam varal com 1,5 mil camisas na Vila Belmiro para promover abertura de contas" },
  maranhense: { veiculo: "O Maranhense", manchete: "Agibank consolida presença no Nordeste e patrocina o São João da Thay 2026 com ações exclusivas" },
};

export const JANELAS_14: Janela[] = [
  // fundo (z 0.75, fora de foco)
  reel("snapgram.io_386667393173_1.mp4", 640, 190, 380, 0.75, 10),
  // meio (z 1, em foco): manchetes intercaladas com os vídeos, alternando alto e baixo
  filme("AGIBANK_HERO_30s_16x9_ON_YT_1.mp4", -60, 300, 760, 1, 5),
  noticia(NOTICIAS_14.meio.veiculo, NOTICIAS_14.meio.manchete, 430, 770, 1, 640),
  reel("snapgram.io_k1c0qxamwlm0_1.mp4", 880, 470, 380, 1, 12),
  noticia(NOTICIAS_14.ge.veiculo, NOTICIAS_14.ge.manchete, 1330, 250, 1, 640),
  filme("AGIBANK_Muda_30s_16X9_LETTERINGS_v06_1.mp4", 1420, 800, 760, 1, 8),
  noticia(NOTICIAS_14.maquina.veiculo, NOTICIAS_14.maquina.manchete, 1840, 540, 1, 640),
  reel("Instagram_1.mp4", 2250, 830, 380, 1, 6),
  noticia(NOTICIAS_14.maranhense.veiculo, NOTICIAS_14.maranhense.manchete, 2200, 230, 1, 640),
  // frente (z 1.3, fora de foco)
  filme("AGIBANK_SJHERO_v4_1.mp4", -380, 960, 600, 1.3, 6),
  reel("snapgram.io_ka9sj3g6yzcc_1.mp4", 2600, 560, 320, 1.3, 8),
];

/* ------------------------------------------------------------ cena 27 */

const F = M + "feiras/leve/";
const foto = (n: string, x: number, y: number, w: number, z: number, foco?: string): Janela => ({ tipo: "foto", src: F + n + ".jpg", x, y, w, h: (w * 2) / 3, z, foco });

/** Manchete simulada já aprovada (mesmo texto da cena 27 anterior). */
export const FACAMP = { veiculo: "Ranking FACAMP 2026", manchete: "Agibank é a empresa mais desejada para se trabalhar entre os estudantes da FACAMP." };

export const JANELAS_27: Janela[] = [
  foto("DSC04347", -120, 250, 620, 0.75),
  foto("DSC09747", 700, 150, 620, 0.75),
  foto("DSC05597", 1500, 160, 620, 0.75),
  foto("CAN_9681", 2300, 260, 620, 0.75),
  foto("CAN_1594", 150, 640, 700, 1),
  foto("DSC04321", 1230, 290, 700, 1),
  foto("DSC08037", 860, 880, 640, 1),
  foto("DSC08012", 1760, 820, 700, 1),
  foto("CAN_1616", 2250, 560, 680, 1),
  foto("DSC01490", -300, 980, 600, 1.3),
  foto("DSC01619", 2700, 180, 600, 1.3),
  // a manchete quase não anda (paralaxe 0.25) para ser lida, sempre na frente das fotos
  { tipo: "noticia", ...FACAMP, x: 960, y: 560, w: 940, z: 1.05, p: 0.25, tam: 60 },
];

export const COLAGEM_FRAMES = 192; // 8 s a 23,976
export const Colagem14: React.FC = () => <Colagem janelas={JANELAS_14} dur={COLAGEM_FRAMES} />;
export const Colagem27: React.FC = () => <Colagem janelas={JANELAS_27} dur={COLAGEM_FRAMES} />;
