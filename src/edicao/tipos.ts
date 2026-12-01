import { cor } from "../brand/theme";

/**
 * Props da composição EdicaoVideo. Gerado por scripts/edicao/monta_props.py
 * (timeline_saida.json + graficos.json). Tempos em segundos do vídeo cortado.
 */
export type Palavra = { text: string; start: number; end: number };

export type Fundo = "azul" | "azulMedio" | "azulEscuro" | "branco" | "cinzaClaro";

type Base = { id: string; inicio: number; duracao: number; zona: string };

export type Grafico =
  | (Base & { tipo: "lowerThird"; nome: string; cargo?: string; fundo?: Fundo })
  | (Base & { tipo: "destaque"; valor: string; texto?: string; lado?: "direita" | "esquerda"; fundo?: Fundo })
  | (Base & {
      tipo: "topicos";
      titulo?: string;
      itens: { texto: string; inicio: number | null }[];
      lado?: "direita" | "esquerda";
      fundo?: Fundo;
    })
  | (Base & { tipo: "cartela"; titulo: string; subtitulo?: string; fundo?: Fundo });

export type EdicaoProps = {
  /** caminho relativo à raiz do repo (Config.setPublicDir(".")) */
  video: string;
  duracao: number;
  palavras: Palavra[];
  legendas: { ativo: boolean; palavraAtiva: boolean; maxPalavras: number };
  logo: { ativo: boolean; versao: "positiva" | "negativa" };
  graficos: Grafico[];
};

export const propsVazias: EdicaoProps = {
  video: "",
  duracao: 5,
  palavras: [],
  legendas: { ativo: true, palavraAtiva: false, maxPalavras: 6 },
  logo: { ativo: false, versao: "negativa" },
  graficos: [],
};

/** Fundo → hex e cor de texto pela tabela de contraste aprovada (tokens.colorContrastPairs). */
export const paleta = (fundo: Fundo = "azul") => {
  const fundoHex = {
    azul: cor.azul,
    azulMedio: cor.azulMedio,
    azulEscuro: cor.azulEscuro,
    branco: cor.branco,
    cinzaClaro: cor.cinzaClaro,
  }[fundo];
  const claro = fundo === "branco" || fundo === "cinzaClaro";
  return {
    fundo: fundoHex,
    texto: claro ? cor.azulEscuro : cor.branco,
    // apoio: azulAgibank sobre branco; sobre cinza claro só azulEscuro (p.39)
    apoio: fundo === "branco" ? cor.azul : claro ? cor.azulEscuro : cor.branco,
    logo: (claro ? "positiva" : "negativa") as "positiva" | "negativa",
  };
};
