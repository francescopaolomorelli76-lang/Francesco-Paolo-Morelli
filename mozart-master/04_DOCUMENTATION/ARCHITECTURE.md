# Architettura
- **Web-app**: `leggio/src/*.js` + `style.css` + `body.html` concatenati da `leggio/build.py` (ordine in `JS_ORDER`) in un unico `index.html`. Modalità: web, `--artifact` (anteprima), `--ios DIR` (librerie locali, offline).
- **Dati**: IndexedDB `fpm-leggio` (store `scores`, annotazioni `ann:<id>` normalizzate 0–1 sulla pagina → indipendenti da zoom/rotazione), impostazioni/setlist in `ST`.
- **PDF**: pdf.js (render, in worker) + pdf-lib (scrittura/unione/esportazione). OCR: Vision (iOS nativo) / tesseract.js (web).
- **iOS**: `mozart-ios/` Swift: `WebViewController` (WKWebView su `mozart://localhost`), `AppSchemeHandler` (serve `Web/`), `MidiBridge`, `SecureHost` (protezione schermate). Ponte JS↔nativo: `window.MozartNative` ⇄ messaggi `cmd` (fileBegin/fileChunk/fileShare, ocr, scanDocs, download, midi*, keepAwake, mail, setSecure/getSecure).
- **Build iOS**: XcodeGen (`project.yml`) + Codemagic (`codemagic.yaml`: `mozart-testflight`, `mozart-unsigned`).
- **Pubblicazione web**: ramo `gh-pages` → `/mozart/`, `/sito/`.
