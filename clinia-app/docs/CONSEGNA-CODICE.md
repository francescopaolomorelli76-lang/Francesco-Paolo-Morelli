# CLINIA — Codice sorgente madre (consegna del 30/11/2026)

© 2026 Francesco Paolo Morelli — FPM Web Design Tech. Tutti i diritti riservati.

## Com'è fatta l'app
Clinia **non è in Dart/Flutter**: è un'app web in **HTML + JavaScript** (un solo file, `index.html`) racchiusa in un'app nativa con **Capacitor** per iPhone/iPad (e Android quando si aggiunge la piattaforma). Si apre e si modifica con qualsiasi editor: Visual Studio Code, Cursor, OpenAI Codex, Xcode, Android Studio. **Non dipende da Claude.**

| Cartella / file | Contenuto |
|---|---|
| `index.html` | Tutta l'app (grafica, logica, moduli 1–52) |
| `img/`, `video/`, `manifest.webmanifest`, `sw.js` | Immagini, video, app installabile dal browser |
| `native/` | Progetto Capacitor iOS (`npm run sync` copia l'app web dentro Xcode) |
| `supabase/` | Database: `schema.sql`, migrazioni 002–025, funzioni server (`functions/`), README con l'ordine |
| `backup/` | Script di backup del database e workflow |
| `docs/` | Verifica dei moduli, guida iPhone, contratto, questa guida |
| `../.github/workflows/` | Compilazione IPA su GitHub, pubblicazione IPA, database sempre sveglio |

## Provare l'app sul computer
Aprire `index.html` con un piccolo server locale (per esempio l'estensione "Live Server" di VS Code). Funziona in modalità prova: i dati restano nel browser.

## Compilare per iPhone / iPad
1. Mac con Xcode recente e Node.js 22.
2. `cd native && npm ci && npm run sync`
3. Aprire `native/ios/App/App.xcodeproj` in Xcode, scegliere il team (account Apple di **Clinia Srl**), Product › Archive › Distribute (App Store Connect).
Senza Mac: il workflow GitHub `clinia-ios.yml` produce `Clinia.ipa` non firmata (Release `clinia-iphone`).

## Android (Google Play)
`cd native && npm i @capacitor/android && npx cap add android && npx cap sync android`, poi aprire la cartella `android` in Android Studio e generare l'AAB firmato. Per bloccare gli screenshot su Android si aggiunge `FLAG_SECURE` in `MainActivity` (modulo 51/52.25).

## Database Supabase
Progetto in Europa (Parigi). Applicare le migrazioni nell'ordine scritto in `supabase/README.md`. **024 e 025 sono pronte ma da applicare solo con l'ok di FPM.** Mai mettere nell'app la chiave `service_role`.

## Servizi esterni e costi
| Servizio | Stato | Costo |
|---|---|---|
| Supabase | attivo (piano gratuito) | 0 € |
| GitHub (codice e build) | attivo | 0 € |
| Jitsi (videovisite) | attivo | 0 € |
| Apple Developer (Clinia Srl) | da aprire | 99 $/anno, a carico di Clinia |
| Google Play Console | da aprire | 25 $ una tantum, a carico di Clinia |
| Intesa Sanpaolo SmartHub (API bonifici) | **non attivo**, da autorizzare | da chiedere alla banca |
| Firebase (notifiche push) | da configurare | 0 € |
| Servizio e-mail automatiche | da scegliere | piano gratuito |

## Cosa NON c'è in questo pacchetto
Nessuna password in chiaro, nessuna chiave API privata, nessuna credenziale bancaria, nessun dato di pazienti. Le password di accesso FPM e Clinia sono salvate solo come impronta PBKDF2.

## Operazioni ancora da completare
Vedi `docs/VERIFICA-51-MODULI.md`, sezioni "Punti delicati" e "Modulo 52".
