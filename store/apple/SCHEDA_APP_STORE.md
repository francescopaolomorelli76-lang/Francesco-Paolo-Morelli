# Mozart — scheda per App Store Connect (bozza da rivedere)
Titolare: FP Morelli — Web Design Tech · Prezzo deciso dal proprietario: **19,90 €** (vedi nota prezzo).

## Dati
- **Nome**: Mozart (30 caratteri max). Se occupato: «Mozart Leggio FPM».
- **Sottotitolo** (30): Leggio digitale per musicisti
- **Bundle ID**: `com.morelli.mozart` · **SKU**: `mozart-fpm-001` · lingua principale: Italiano
- **Categoria**: Musica (secondaria: Produttività) · **Classificazione età**: 4+ (nessun contenuto sensibile; l'app può aprire pagine web per cercare canzoni → rispondere al questionario con onestà)
- **Parole chiave** (100): spartiti,leggio,pdf,coro,cantanti,pianoforte,accordi,metronomo,annotazioni,musica,canto,lirica
- **URL assistenza**: https://francescopaolomorelli76-lang.github.io/francesco-paolo-morelli/mozart/supporto/
- **URL privacy**: https://francescopaolomorelli76-lang.github.io/francesco-paolo-morelli/mozart/privacy/
- **Copyright**: © 2026 FP Morelli — Web Design Tech

## Testo promozionale (170)
Il leggio digitale per cantanti, cori e musicisti: i tuoi spartiti in PDF, le annotazioni con Apple Pencil, la pronuncia sotto le note. Funziona anche senza Internet.

## Descrizione
Mozart è il leggio digitale per cantanti lirici, artisti del coro, pianisti, strumentisti, insegnanti e studenti.

LEGGI
• Importa PDF da File, AirDrop o fotocamera (scansione dello spartito di carta)
• Cambio pagina con effetto, zoom a due dita, tutto schermo veloce, pedaliera Bluetooth
• Setlist per prove e concerti, modalità spettacolo, segnalibri

ANNOTA
• Penna, evidenziatori, testo, lazzo e figure musicali, anche con Apple Pencil
• Accordi in notazione italiana e internazionale e segno metronomico
• Versioni precedenti delle annotazioni

PER CANTANTI
• Pronuncia e traslitterazione sotto le note (italiano, francese, tedesco, inglese, russo) e traduzione
• Vocalizzi, esercizi di respirazione, accordatore, pianoforte e registrazione

TUO E PRIVATO
• Gli spartiti restano sul tuo dispositivo: nessun account, nessuna pubblicità, nessun tracciamento
• Funziona senza connessione

Acquisto unico: nessun abbonamento.
(Non inserire altro finché non è vero e provato su dispositivo.)

## Privacy («etichette alimentari»)
Dati raccolti: **nessuno** (nessun tracciamento, nessuna analisi). Il microfono e la fotocamera sono usati solo sul dispositivo.
Nota: se in app resta la ricerca web di canzoni/GIF, le richieste vanno direttamente ai siti scelti (indirizzo IP): da dichiarare in modo coerente con la privacy policy.

## Note per la revisione Apple
«Mozart è un leggio per spartiti in PDF. Non serve account. Per provarlo: tocca “Importa” e scegli un PDF, oppure usa i tre spartiti di esempio che compaiono al primo avvio. Tieni premuto sulla pagina per annotare. La protezione schermate (screenshot neri) è attiva di proposito e si disattiva da Impostazioni → Proteggi le schermate. Il microfono serve per accordatore e registrazioni; la fotocamera per scansionare spartiti; il Bluetooth per tastiere MIDI.»

## Conformità: punti da risolvere prima dell'invio
1. **Contenuti di terze parti (Guideline 5.2)**: «Canto pop e Songbook» scarica testi/accordi da accordiespartiti.it, la GIF da servizi esterni, «Importa dal web»: rischio di rifiuto o di reclamo di copyright. Opzioni: (a) togliere queste funzioni dalla build App Store, (b) tenerle ma solo con permesso scritto dei siti. **Decisione del proprietario.**
2. **Funzionalità minima (4.2)**: l'app è una WebView ma ha funzioni native (Vision, VisionKit, MIDI, condivisione): scriverlo nelle note di revisione.
3. **Screenshot protetti**: Apple può non vedere l'interfaccia nei suoi test → già spiegato nelle note; fornire anche screenshot ufficiali.
4. **Screenshot App Store**: servono iPad 13" (2064×2752) e iPhone 6,9" (1320×2868): da produrre dall'app su dispositivo/simulatore (da qui non possibile).
5. **Nome «Mozart»**: verificare disponibilità in App Store Connect.
6. **Prezzo 19,90**: Apple usa livelli di prezzo; se 19,90 non è selezionabile si sceglie il più vicino (es. 19,99 €). Google Play accetta 19,90.
7. **Codice Mozart76 e sblocco a condivisioni**: con un'app a pagamento senza acquisti in-app non c'è nulla da sbloccare → **non implementare**. I codici promo ufficiali per app a pagamento vanno verificati sulle regole Apple correnti.
