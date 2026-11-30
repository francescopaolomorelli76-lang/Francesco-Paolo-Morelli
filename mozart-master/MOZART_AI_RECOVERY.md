# MOZART — Documento di recupero per qualsiasi IA o sviluppatore
Aggiornato: 2026-11-30 · Proprietà: FP Morelli — Web Design Tech

1. **Cos'è**: Mozart = leggio digitale per musicisti/cantanti (nero e oro), web-app single-file + app iOS (WKWebView). © FP Morelli — Web Design Tech. Dedica: «In affettuosa memoria del caro collega e amico Francesco De Candia».
2. **Obiettivi**: piattaforma musicale professionale, offline, stabile (vedi brief MOZART MASTER 2027, moduli 01–35).
3. **Funzionalità richieste**: `04_DOCUMENTATION/REPORT_INIZIALE.md` (tabella per modulo).
4. **Architettura**: `04_DOCUMENTATION/ARCHITECTURE.md`.
5. **Linguaggi**: JavaScript (web-app), CSS/HTML, Python (build), Swift (iOS), Kotlin/Flutter (progetto Android separato "Manga Vox", NON Mozart).
6. **Cartelle**: `leggio/` web-app (src/ + build.py + vendor/), `mozart-ios/` app iOS (XcodeGen project.yml, Swift), `mozart-android/` guida Android, `sito/` e `sito2/` sito promozionale, `canzoniere/` indici, `docs/`, `codemagic.yaml`, `mozart-master/` questa documentazione.
7. **Completate** (provate in browser): vedi `MOZART-RIEPILOGO.md` (annotazioni, lingue, accordi, Songbook, canzoniere, scanner, import web, respiro, timer, barra Annota…), Scrivici (web).
8. **Incomplete / non provate su dispositivo**: tutto il Swift (SecureHost, mail, scanDocs, MIDI, download); Android; moduli 10, 14, 20, 23-29, 32 (vedi report).
9. **Ultimo modulo affrontato**: FASE 1 (backup + analisi + documenti) del MASTER 2027; prima: Scrivici + anti-screenshot.
10. **Ultima operazione**: creazione cartella `mozart-master/` e tag di backup.
11. **File modificati di recente**: `leggio/src/app.js` (Contact), `native.js`, `icons.js`, `mozart-ios/Mozart/{SecureHost,WebViewController}.swift`.
12. **Bug noti**: segnalati dall'utente su iPad e non riprodotti qui (crash in annotazione, pagine bianche, "Prima e dopo" bloccato nelle vecchie build). Servono log dall'iPad.
13. **Dipendenze**: Python 3; Node + Playwright (solo test); librerie JS in `leggio/vendor` e CDN cdnjs (pdf.js, pdf-lib, tesseract…); XcodeGen + Xcode per iOS. Vedi `DEPENDENCIES.md`.
14. **Comandi**: `python3 leggio/build.py` → `leggio/index.html`; `python3 leggio/build.py --ios mozart-ios/Web`; poi `cd mozart-ios && xcodegen generate` e build in Xcode/Codemagic ("Mozart iOS prova").
15. **Ultimi test**: Playwright su Chromium (touch via CDP) — OK per moduli web; **nessun test su iPad/Android**.
16. **Ultimo backup**: tag Git `mozart-master-original-backup` (= commit `e7f9ce9`) + `MOZART_MASTER_ORIGINAL_BACKUP.zip` (sha256 `40dd327b…c7ee3e`, consegnato al proprietario).
17. **Ultimo commit funzionante**: `e7f9ce9` (ramo `claude/fervent-sagan-xuja93`).
18. **Prossima operazione**: Modulo 01 — aggiungere registro diagnostico errori + schermata "Invia diagnostica" e recupero ultima sessione; poi decidere Mod. 20 (vedi report).
