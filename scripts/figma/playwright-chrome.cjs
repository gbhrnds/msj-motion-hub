// Substituto mínimo de playwright.chromium para os importadores do Figma/Illustrator, usando o Chrome já instalado
// (DevTools Protocol). Usado quando o playwright não está instalado. Só o que os importadores usam:
// launch → newPage → setContent / goto / evaluate → close.
const { spawn } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");
const CHROME = process.env.CHROME_REMOTION || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shim-chrome-"));
  const proc = spawn(CHROME, ["--headless=new", "--disable-gpu", "--remote-debugging-port=0", "--allow-file-access-from-files", `--user-data-dir=${dir}`, "about:blank"], { stdio: "ignore" });
  let porta;
  for (let i = 0; i < 100 && !porta; i++) { await espera(100); try { porta = fs.readFileSync(path.join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch { /* ainda subindo */ } }
  const alvos = await (await fetch(`http://127.0.0.1:${porta}/json`)).json();
  const ws = new WebSocket(alvos.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let n = 0; const pend = new Map(); const evs = [];
  ws.addEventListener("message", (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } else if (d.method) evs.forEach((f) => f(d)); });
  const cmd = (method, params = {}) => new Promise((res, rej) => { const id = ++n; pend.set(id, (d) => (d.error ? rej(new Error(d.error.message)) : res(d.result))); ws.send(JSON.stringify({ id, method, params })); });
  await cmd("Page.enable");
  await cmd("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  const carrega = (url) => { const ok = new Promise((r) => evs.push((d) => d.method === "Page.loadEventFired" && r())); return cmd("Page.navigate", { url }).then(() => ok); };
  const page = {
    async setContent(html) { const f = path.join(dir, `p${n}.html`); fs.writeFileSync(f, html); await carrega("file://" + f); },
    goto: (url) => carrega(url),
    async evaluate(fn, arg) {
      const r = await cmd("Runtime.evaluate", { expression: `(${fn.toString()})(${arg === undefined ? "" : JSON.stringify(arg)})`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 800));
      return r.result.value;
    },
  };
  return { newPage: async () => page, close: async () => { ws.close(); proc.kill(); await espera(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* o Chrome ainda solta arquivos: o sistema limpa a pasta temporária */ } } };
}
module.exports = { chromium: { launch } };
