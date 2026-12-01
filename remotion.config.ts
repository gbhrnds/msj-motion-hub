/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// MSJ Motion Hub: usa a raiz do projeto como pasta pública,
// assim staticFile() enxerga brand/ e projects/ sem precisar duplicar arquivos.
Config.setPublicDir(".");

// Ambiente de nuvem (Claude Code web): o download do Chrome do Remotion é
// bloqueado pela rede; usa o headless shell pré-instalado se ele existir.
// Na máquina local o caminho não existe e o Remotion segue com o próprio Chrome.
const chromeNuvem =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (existsSync(chromeNuvem)) {
  Config.setBrowserExecutable(chromeNuvem);
}
