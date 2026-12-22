// Navegador do render: na nuvem usa o Chromium já instalado; no computador do time (Mac/Windows) deixa o
// Remotion baixar o Chrome Headless Shell dele na primeira execução.
// Se a rede bloquear esse download, aponte para um Chrome instalado:
//   CHROME_REMOTION="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node scripts/...
import fs from "node:fs";
import process from "node:process";
const NUVEM = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const LOCAL = process.env.CHROME_REMOTION;
export const navegador = LOCAL
  // gl "swangle" (raster por software): com a GPU do Mac, o render paralelo às vezes perdia um elemento num quadro
  // (flicker nas saídas). Por software, todos os quadros saem iguais ao render quadro a quadro.
  ? { browserExecutable: LOCAL, chromeMode: "chrome-for-testing", chromiumOptions: { gl: "swangle" } }
  : fs.existsSync(NUVEM)
    ? { browserExecutable: NUVEM, chromeMode: "chrome-for-testing" }
    : {};
