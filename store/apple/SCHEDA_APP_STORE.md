# Mozart — scheda per App Store Connect (bozza da rivedere)
Titolare: FP Morelli — Web Design Tech · Prezzo deciso dal proprietario: **19,90 €** (vedi nota prezzo).

## Dati
- **Nome nello store: «Mozart Leggio FPM»** («Mozart» era occupato; Apple ID app 6841934496, SKU MOZART-001). Prima scelta «Mozart - FPM» (deciso dal proprietario, 30 caratteri max; sotto l'icona sul dispositivo resta «Mozart»).
- **Sottotitolo** (30): Leggio digitale per musicisti
- **Bundle ID**: `com.morelli.mozart.LRL5GY5VG3` (quello registrato nella scheda App Store Connect) · **SKU**: `MOZART-001` · lingua principale: Italiano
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

## Decisioni del proprietario (2 dic 2026)
- **Prezzo: 19,99 €** (livello Apple). Acquisto unico.
- **Contenuti di terzi**: versione App Store **senza** Canto pop/Songbook da siti e senza «Importa dal web» (build con `MOZART_STORE=1`). Tornano con un aggiornamento dell'app dopo l'approvazione e solo con permesso dei siti: nessun interruttore nascosto o a distanza (vietato da Apple). Le GIF restano (servizio con chiave personale dell'utente).
- **Mozart76 e sblocco condivisioni**: accantonati (verranno trattati nel sito web).

## Da fare prima dell'invio
1. Screenshot iPad 13" (2064×2752) e iPhone 6,9" (1320×2868), da dispositivo/simulatore.
2. Prova in TestFlight su iPad reale.
3. Verificare che il nome «Mozart - FPM» sia disponibile in App Store Connect.
4. Note di revisione: spiegare le funzioni native (Vision, VisionKit, MIDI, condivisione) per la guideline 4.2 e la protezione schermate.
