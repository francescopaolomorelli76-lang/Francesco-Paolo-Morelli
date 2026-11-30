# MOZART MASTER 2027 — Report iniziale (Modulo 35-A)

Data: 2026-11-30 · Base: commit `e7f9ce9` (tag Git `mozart-master-original-backup`).
Legenda: **P** = presente nel codice · **V** = verificato (browser/Playwright) in sessioni precedenti · **?** = presente ma NON ri-verificato ora · **—** = assente · **iOS-nv** = Swift scritto ma mai compilato/provato su dispositivo.
Questa tabella dice solo ciò che ho visto nel codice o provato: nessun modulo è dichiarato "completo" finché non è collaudato su iPad reale.

| Mod | Funzionalità | Stato attuale | Azione | Prio | Dipendenze / costi / limiti |
|---|---|---|---|---|---|
| 01 | Stabilità, pagine bianche, crash, memoria | PDF.js in worker, salvataggio su pagehide/visibilitychange (words.js), alleggerimento PDF >18 MB (V). Registro diagnostico, avvisi di memoria, recupero ultima sessione: — | Correggere / implementare | **Massima** | Cause dei crash non riproducibili qui: servono log dall'iPad (vedi Rec. 1) |
| 02 | Lettore, gesti, zoom, giro pagina | P, V (touch via CDP); riallineamento a Annota off (tweaks.js) V | Migliorare | Alta | — |
| 03 | iPhone/iPad, Pencil, AirDrop | Pointer Events con pressione (anno.js) P; condivisione nativa iOS-nv; iCloud: — | Verificare su dispositivo | Alta | Tilt/hover/squeeze: richiedono API UIKit native (UIPencilInteraction) — non nel WebView |
| 04 | UI glass, barra Annota | P, V (barra scorrevole, trasparenza regolabile, etichette) | Migliorare | Media | — |
| 05 | Evidenziatori | P (palette, opacità, mano) ? | Verificare tutti i punti del modulo | Alta | — |
| 06 | Copia righi, OCR testo, omoritmia | P (Vision iOS-nv + tesseract web) ? | Verificare p.7 appendice_barbiere.pdf (non nel repo) | Alta | OMR assente: omoritmia solo su testo |
| 07 | Editor testo, nota per nota | P (textbox.js, words.js) ? | Verificare 16–17 pt, memoria font | Alta | — |
| 08 | Lazzo, strumento Mano | P ? | Verificare | Media | — |
| 09 | Dizione/traslitterazione | P: it/fr/de/en/ru (langs.js, lyr.js) V; es/la/pt/cs: parziale/—; IPA: — | Ampliare | Media | Servizi di traduzione online: non raggiungibili dal sandbox |
| 10 | OMR + ascolto note | — (solo OCR testo) | Implementare / valutare motore | Bassa | Motori OMR (Audiveris AGPL ⇒ licenza!) da valutare; costo/tempo alto |
| 11 | Figure, accordi, metronomo | P, V (Chords, glyphs.js) | Migliorare | Media | — |
| 12 | Pianoforte, MIDI | piano.js, audio.js P; Core MIDI: MidiBridge.swift iOS-nv; campioni: da verificare licenza | Verificare | Alta | Campioni pianoforte: licenza da documentare |
| 13 | Per Cantanti, vocalizzi, REC, respiro | singers.js P ?, respiro V; REC/export M4A-WAV: da verificare | Verificare | Alta | MP3: non nativo |
| 14 | Emoji/GIF/avatar | Emoji ? ; GIF animate/ricerca: — | Implementare | Bassa | GIF: servizi (Tenor/Giphy) hanno condizioni/limiti → costi da approvare |
| 15 | Importa/scansiona/crea | P, V (scan2/scanlive/fix/webimp/compose) | Migliorare | Media | IMSLP/Mutopia: da implementare nel rispetto delle licenze |
| 16 | Songbook pop e trasposizione | P, V (songbook.js, PopSong, Chords) | Migliorare | Media | Fonte: accordiespartiti.it — verificare condizioni d'uso |
| 17 | Database compositori/opere | info.js P ? ; Wikidata: — | Implementare | Media | Wikidata gratuito, cache locale |
| 18 | Backup/forScore/autosalvataggio | forscore.js, dups.js (conflitti) P ?; versioni precedenti, backup incrementali: — | Correggere/implementare | **Alta** | Solo formati accessibili legalmente |
| 19 | Timer, tutorial, manuale, FPM WEB | Timer P V; tutorial iniziale: —; manuale con ricerca: —; **Scrivici P (nuovo, V web / iOS-nv)** | Implementare | Media | — |
| 20 | Condividi con un amico, Mozart76, dedica | Dedica P V (splash +2 s, copyright); condivisione amico: —; codice/referral: — | **Fermo in attesa di decisione** (vedi sotto) | Media | Regole Apple/Google su sblocchi per condivisioni |
| 21 | Anti-screenshot | iOS: SecureHost + isCaptured + avviso (iOS-nv); Android: solo guida | Verificare su iPad | Alta | Blocco 100% impossibile; Android senza progetto |
| 22 | Codice madre indipendente | Tutto in Git; docs di recupero: **creati ora** | Completare | **Massima** | — |
| 23 | Pedaliera Bluetooth | showPedals P (tasti fissi); assegnazione/test: — | Implementare | Media | Pedali = tastiere HID |
| 24 | Studio voci SATB | — (richiede OMR/MIDI/MusicXML) | Valutare (MIDI/MusicXML import) | Bassa | Dipende da Mod. 10 |
| 25 | Segnalibri | bookmarks P base | Ampliare | Media | — |
| 26 | Cambio pagina intelligente | — | Sperimentale, ultima | Bassa | Rischio affidabilità |
| 27 | Intonazione vocale | tune.js (accordatore) P ? | Ampliare | Bassa | — |
| 28 | Modalità spettacolo | Setlist P, keepAwake iOS-nv, tutto schermo veloce V | Ampliare | Alta | — |
| 29 | Direttore e coro | — | Valutare | Bassa | Richiede backend/cloud: **costi da approvare** |
| 30 | Sicurezza/privacy | PRIVACY.md P; Keychain/credenziali: N/A (nessuna chiave in app) | Audit | Alta | — |
| 31 | Offline/costi | Gran parte offline (librerie in app iOS) | Tabella servizi: in `SERVIZI_E_COSTI.md` | Media | — |
| 32 | Pannello admin | — | Valutare dopo | Bassa | Backend = costi/privacy |
| 33 | Store | docs/PLAY_STORE.md, TESTFLIGHT.md, store/ P | Preparare | Media | Apple Developer 99 USD/anno; Google Play 25 USD una tantum |
| 34 | Collaudo | Test sparsi V; nessuna suite; nessun test su iPad | Creare TEST_REPORT | Alta | Servono dispositivi reali |
| 35 | Consegna | Questa cartella + script pacchetto | In corso | — | — |

## Punti che richiedono la tua decisione (non li implemento da solo)
1. **Mozart76 e sblocco a 50 condivisioni (Mod. 20).** Le regole degli store sui premi/sblocchi legati alle condivisioni sono severe e cambiano: **non le ho ancora verificate sul testo aggiornato** (da fare prima di qualsiasi codice; non cito numeri di articolo a memoria). Strada probabilmente conforme: **codici promozionali ufficiali di App Store Connect / Google Play** (anche per «Mozart76»), senza obbligare nessuno a fare marketing. Prima di scrivere codice devo sapere: le funzioni "aggiuntive" sono a pagamento? Qual è il modello commerciale attuale? Verificherò le regole aggiornate al momento.
2. **Backend (Mod. 29, 32).** Richiede un servizio cloud con costi: serve la tua approvazione dopo la stima.
3. **OMR (Mod. 10, 24).** Lavoro molto grande e licenze da scegliere: propongo di rinviarlo e di partire da import MIDI/MusicXML.
