# Istruzioni per il bot (ChatGPT in Cowork) — pubblicare Mozart su Google Play

Responsabile: Francesco. Verifica del lavoro: Claude (in questa chat). Il bot opera solo su Google Play Console e su GitHub, **mai** su altro.

## Regole ferree
1. **Mai** chiedere o scrivere in chat password di Google, codici di verifica, chiavi o il contenuto di `DATI-CHIAVE-MOZART-ANDROID.txt`. Accesso, verifica identità e pagamenti li fa Francesco di persona.
2. Prima di ogni invio definitivo (invio in revisione, pubblicazione, prezzo, paesi) **fermarsi e chiedere il via libera** a Francesco. Gli altri passaggi si possono fare e poi riferire.
3. Se un campo non è chiaro, non inventare: scrivere cosa chiede la Console e aspettare.
4. Dopo ogni fase riportare: cosa è stato fatto, cosa ha risposto la Console, eventuali errori **con il testo esatto**.
5. Se un invio viene respinto, riportare il testo della motivazione, non rilanciare.

## Note di verifica (5 dic)
- Ramo di tutto il lavoro Android: `claude/mozart-android`. L'AAB firmato **non esiste ancora**: si genera in FASE 3 dopo i segreti.
- Sicurezza dei dati: **non** dichiarare «nessun dato raccolto»; vedi `SCHEDA_GOOGLE_PLAY.md`.
- Account personale nuovo: test chiuso con almeno 12 tester per 14 giorni prima della produzione.
- Gli screenshot Android veri sono già in `screenshots-android-9x16/`.

## FASE 1 — Francesco (non delegabile)
- Creare l'account su https://play.google.com/console (costo una tantum circa 25 $), verifica identità, profilo pagamenti/commerciante per le app a pagamento.
- Dire al bot quando è pronto e che è già dentro la Console.

## FASE 2 — Segreti su GitHub (bot, con i dati di Francesco)
Repository `francescopaolomorelli76-lang/Francesco-Paolo-Morelli` → Settings → Secrets and variables → Actions → New repository secret. Creare i 4 segreti **copiando i valori dal file DATI-CHIAVE-MOZART-ANDROID.txt che Francesco ha ricevuto** (Francesco incolla i valori nel campo, il bot non li ripete in chat):
- `ANDROID_KEYSTORE_B64`, `ANDROID_KS_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

## FASE 3 — Generare il pacchetto firmato (.aab)
Ramo: `claude/mozart-android`.
- Actions → «Mozart Android Play» → Run workflow (se non compare, fare un push che cambia `store/android/BUILD_TRIGGER.txt` su quel ramo, scrivendo una riga di testo con la data).
- Aspettare «success». Scaricare l'artefatto `Mozart-Android-aab` (file `app-release.aab`). Se il download è bloccato, dirlo a Francesco: lo scarica lui dalla pagina della corsa.
- Se fallisce, riportare le righe di errore esatte.

## FASE 4 — Play Console
1. **Crea app**: nome «Mozart Leggio FPM», lingua Italiano, tipo App, **A pagamento**, accettare le dichiarazioni.
2. **Scheda dello store principale**: copiare titolo, descrizione breve e completa da `store/android/SCHEDA_GOOGLE_PLAY.md`; caricare icona 512 e immagine in evidenza da `store/android/graphics/`; screenshot da `store/android/screenshots-android-9x16/` (sia telefono sia tablet).
3. **Contenuti dell'app**: informativa privacy (URL nella scheda), annunci = no, accesso app = nessun account, classificazione contenuti (questionario con le risposte della scheda), pubblico di destinazione, sicurezza dei dati (nessun dato raccolto/condiviso).
4. **Prezzo e paesi**: 19,99 € — **chiedere il via libera a Francesco prima di confermare**. Paesi: come App Store (174) se la Console li offre, altrimenti tutti quelli disponibili.
5. **Firma**: scegliere «Firma di Play» (Play App Signing) quando la Console lo propone, e usare il `.aab` come file di caricamento.
6. **Test**: creare una release di test (interna o chiusa, secondo ciò che la Console richiede per un account nuovo), aggiungere l'e-mail di Francesco come tester, caricare l'`.aab`. Riportare a Francesco il link di adesione al test.
7. Dopo la prova di Francesco: **produzione** → nuova release con lo stesso `.aab` → note di versione «Prima versione di Mozart» → **chiedere il via libera** → inviare in revisione.

## Dopo la revisione
- Se approvata: pubblicazione solo dopo il via libera di Francesco. Poi inserire il link Google Play nel sito e nel kit marketing.
- Se respinta: riportare il testo esatto del rifiuto.

## Cosa NON deve fare il bot
- Non toccare l'app iOS / App Store Connect.
- Non modificare codice dell'app: se serve una modifica, la chiede a Claude.
- Non cambiare prezzo, paesi o nome senza via libera.
- Non scrivere chiavi in file, commit, issue o chat.
