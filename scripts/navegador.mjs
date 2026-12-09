// Navegador do render: na nuvem usa o Chromium já instalado; no computador do time (Mac/Windows) deixa o
// Remotion baixar o Chrome Headless Shell dele na primeira execução.
import fs from "node:fs";
const NUVEM = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
export const navegador = fs.existsSync(NUVEM) ? { browserExecutable: NUVEM, chromeMode: "chrome-for-testing" } : {};
