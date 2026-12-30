#!/usr/bin/env python3
"""Assembla Mozart.

  python3 leggio/build.py                       -> leggio/index.html (web-app installabile)
  python3 leggio/build.py --artifact OUT.html   -> versione per l'anteprima su claude.ai
  python3 leggio/build.py --ios DIR             -> contenuto dell'app iPad/iPhone (offline, librerie locali)
"""
import base64, os, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
VENDOR = ROOT / "vendor"
LOGO = ROOT / "logo160.jpg"
COVER = ROOT / "cover.webp"
SEAL = ROOT / "fpm_seal320.webp"
STATIC = [(COVER, "cover.webp"), (SEAL, "fpm_seal.webp")]

CDN = "https://cdnjs.cloudflare.com/ajax/libs/"
FONTS = ("https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,700;0,6..96,900;"
         "1,6..96,600&family=Manrope:wght@400;500;600;700;800&family=Noto+Music&display=swap")
JS_ORDER = ["diag.js", "store.js", "icons.js", "glyphs.js", "app.js", "anno.js", "insert.js", "audio.js", "forscore.js",
            "features.js", "singers.js", "lyrics.js", "pron.js", "uizoom.js", "textbox.js", "fix.js", "finger.js", "stable.js", "extras.js", "piano.js", "clock.js", "words.js", "shapes.js", "compose.js", "tune.js", "dups.js", "info.js", "lyr.js", "langs.js", "palette.js", "tweaks.js", "scan2.js", "scanlive.js", "pagenum.js", "link.js", "webimp.js", "more.js", "songbook.js", "pro.js", "canz_data.js", "canzoniere.js", "annomove.js", "storebuild.js", "native.js"]


# Versione App Store (MOZART_STORE=1, solo iOS): il codice che preleva contenuti da siti terzi non entra nel pacchetto.
STORE_CUT = re.compile(r"//#STORE-CUT-START.*?//#STORE-CUT-END\n?", re.S)
STORE_BUTTONS = re.compile(r'<button[^>]*data-(?:m|s|src|act)="(?:web|pop)"[^>]*>.*?</button>\s*', re.S)
STORE_FORBIDDEN = ["accordiespartiti", "WebImport.fixUrl", "PopSong.search", "PopSong.drawBook", 'data-m="pop"', 'data-m="web"',
                   'data-act="pop"', 'data-act="web"', 'data-src="web"', 'data-s="web"', "Importa dal web", "Canto pop", "drive.google.com", "dropbox.com"]


def build(mode: str) -> str:
    logo = "data:image/jpeg;base64," + base64.b64encode(LOGO.read_bytes()).decode()
    # copertina e sigillo: nell'app e sul sito sono file (caricati una volta e messi in cache);
    # solo l'anteprima di claude.ai li incorpora nella pagina
    if mode == "artifact":
        cover = "data:image/webp;base64," + base64.b64encode(COVER.read_bytes()).decode()
        seal = "data:image/webp;base64," + base64.b64encode(SEAL.read_bytes()).decode()
    else:
        cover, seal = COVER.name, "fpm_seal.webp"
    css = (SRC / "style.css").read_text().replace("__COVER__", cover)
    body = (SRC / "body.html").read_text().replace("__LOGO__", logo).replace("__COVER__", cover).replace("__SEAL__", seal)
    store = mode == "ios" and os.environ.get('MOZART_STORE') == '1'
    order = ["store_stub.js" if (store and f == "webimp.js") else f for f in JS_ORDER]
    js = "\n".join((SRC / f).read_text() for f in order).replace("__LOGO__", logo).replace("__COVER__", cover).replace("__SEAL__", seal)
    ios = mode == "ios"
    if store:
        js = STORE_BUTTONS.sub("", STORE_CUT.sub("", js))
        body = STORE_BUTTONS.sub("", body)
        js = js.replace(" Con “Canto pop e Songbook” cerchi canzoni con accordi e le raccogli in un Songbook con indice.", "").replace("a:'pop'}", "}")
    if store: js = 'window.MOZART_STORE=true;\n' + js
    fonts = '<link rel="stylesheet" href="lib/fonts.css">' if ios else (
        '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
        f'<link rel="stylesheet" href="{FONTS}">')
    head = f"""<title>Mozart</title>
<meta name="claude:viewport-fit-sides" content="cover">
{fonts}
<style>
{css}
</style>
"""
    if ios:
        # nell'app il lettore PDF lavora in un thread separato: la pagina resta fluida
        libs = '<script src="lib/pdf.min.js"></script>\n<script src="lib/pdf-lib.min.js"></script>\n'
        consts = 'const PDFJS_WORKER = "lib/pdf.worker.min.js";\nconst SQLJS_URL = "lib/";\nconst PAKO_URL = "lib/pako.min.js";\nconst PIANO_URL = "lib/piano/";'
    else:
        libs = (f'<script src="{CDN}pdf.js/3.11.174/pdf.min.js"></script>\n'
                f'<script src="{CDN}pdf.js/3.11.174/pdf.worker.min.js"></script>\n'
                f'<script src="{CDN}pdf-lib/1.17.1/pdf-lib.min.js"></script>\n')
        consts = (f'const PDFJS_WORKER = "{CDN}pdf.js/3.11.174/pdf.worker.min.js";\n'
                  f'const SQLJS_URL = "{CDN}sql.js/1.8.0/";\n'
                  f'const PAKO_URL = "{CDN}pako/2.1.0/pako.min.js";\n'
                  'const PIANO_URL = "piano/";')
    scripts = f"""{libs}<script>
{consts}
{js}
boot();
</script>
"""
    if mode == "artifact":
        return head + body + scripts
    if store:  # controllo: nel pacchetto Store non deve restare nulla delle funzioni da siti terzi
        found = [w for w in STORE_FORBIDDEN if w in body + scripts]
        if found:
            raise SystemExit("MOZART_STORE: trovate tracce di funzioni da siti esterni: " + ", ".join(found))
    return f"""<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#0b0a08">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Mozart">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="apple-touch-startup-image" href="cover.jpg">
<link rel="icon" href="icon-512.png">
<style>[hidden]{{display:none!important}}:root{{padding-top:0}}body{{margin:0}}*{{box-sizing:border-box}}</style>
{head}</head>
<body>
{body}{scripts}</body>
</html>
"""


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--artifact":
        pathlib.Path(sys.argv[2]).write_text(build("artifact"))
    elif len(sys.argv) > 2 and sys.argv[1] == "--ios":
        out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
        (out / "index.html").write_text(build("ios"))
        lib = out / "lib"
        if lib.exists():
            shutil.rmtree(lib)
        shutil.copytree(VENDOR, lib)
        for src, name in STATIC:
            shutil.copy(src, out / name)
    else:
        (ROOT / "index.html").write_text(build("web"))
        for src, name in STATIC:
            if src.name != name: shutil.copy(src, ROOT / name)
    print("ok")
