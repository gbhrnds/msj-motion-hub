"""Mede largura de textos na Agibank Sans com o Chrome headless (canvas.measureText). Uso: mede(lista de (s, fs, peso))."""
import json, os, subprocess, tempfile, pathlib
RAIZ = pathlib.Path(__file__).resolve().parents[2]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PESOS = {300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}
def mede(itens):
    faces = "".join(f'@font-face{{font-family:"AS";font-weight:{w};src:url("file://{RAIZ}/brand/fonts/AgibankSans-{n}.woff2")}}' for w, n in PESOS.items())
    html = f"""<html><head><style>{faces}</style></head><body><pre id=o></pre><script>
const I={json.dumps(itens)};
Promise.all(Object.keys({json.dumps({str(k): 1 for k in PESOS})}).map(w=>document.fonts.load(w+' 40px AS'))).then(()=>{{
 const c=document.createElement('canvas').getContext('2d');
 document.getElementById('o').textContent='@@'+JSON.stringify(I.map(([s,fs,w])=>{{c.font=w+' '+fs+'px AS';return c.measureText(s).width}}))+'@@';
}});</script></body></html>"""
    d = tempfile.mkdtemp(); p = os.path.join(d, "m.html"); open(p, "w").write(html)
    out = subprocess.run([CHROME, "--headless", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=8000", "--dump-dom", "file://" + p], capture_output=True, text=True).stdout
    return json.loads(out.split("@@")[1])
if __name__ == "__main__":
    print(mede([["Databricks", 70.9, 700], ["e conversacionais no ", 60.3, 300], ["22", 202, 800]]))
