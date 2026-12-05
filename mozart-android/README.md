# Mozart per Android (base del progetto — NON ancora provata su dispositivo)

Stessa web-app di iPad/iPhone (versione Store, senza funzioni da siti esterni) dentro una WebView.
- `app/src/main/java/com/morelli/mozart/MainActivity.kt`: WebView, file, microfono/fotocamera, condivisione file, schermo acceso, indietro.
- Il contenuto web si genera in automatico a ogni compilazione: `MOZART_STORE=1 python3 leggio/build.py --ios app/src/main/assets/web`.
- `leggio/src/native.js` (blocco `MozartAndroid`): backup e PDF annotati passano dal foglio di condivisione di Android.
- Compilazione di prova su GitHub: workflow "Mozart Android" (push su `claude/mozart-android`). Produce un APK non firmato per prove.

## Non ancora fatto
- Prova su un telefono/tablet Android vero (tocchi, annotazioni, backup, microfono, fotocamera).
- Scansione documenti e riconoscimento testo nativi (su iOS usano Vision/VisionKit): su Android per ora si usa la scansione del browser.
- Tastiere MIDI Bluetooth.
- Firma di rilascio (AAB) e scheda Google Play: serve account sviluppatore (25 $ una tantum), keystore, screenshot, classificazione contenuti, sicurezza dei dati, tester previsti da Google per gli account personali nuovi.
