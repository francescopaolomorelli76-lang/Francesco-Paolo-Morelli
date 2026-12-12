# Mozart — scheda per Google Play Console
Titolare: FP Morelli — Web Design Tech · Pacchetto: `com.morelli.mozart` · Versione 1.0

## Dati principali
- **Nome app** (max 30): Mozart Leggio FPM
- **Descrizione breve** (max 80, 79): Leggio digitale per cantanti, cori e musicisti: spartiti PDF, note e pronuncia.
- **Categoria**: Musica e audio (in alternativa: Produttività)
- **Tipo**: App a pagamento, **19,99 €** una sola volta (nessun acquisto in-app, nessuna pubblicità). Attenzione: su Google Play un'app a pagamento non può diventare gratuita in seguito; serve un profilo pagamenti/commerciante nella Console.
- **E-mail di contatto**: fpm@fpmwebdesigntech.it
- **Sito**: https://francescopaolomorelli76-lang.github.io/Francesco-Paolo-Morelli/
- **Informativa privacy (URL)**: https://francescopaolomorelli76-lang.github.io/Francesco-Paolo-Morelli/mozart/privacy/
- **Lingua principale**: Italiano (aggiungere Inglese se si vuole)

## Descrizione completa (max 4000)
Mozart è il leggio digitale per cantanti lirici, artisti del coro, pianisti, strumentisti, insegnanti e studenti.

LEGGI
• Importa i tuoi spartiti in PDF dal dispositivo o scansiona lo spartito di carta con la fotocamera
• Cambio pagina con effetto, zoom a due dita, tutto schermo veloce, pedaliera Bluetooth
• Setlist per prove e concerti, modalità spettacolo, segnalibri

ANNOTA
• Penna, evidenziatori, testo, lazo e figure musicali, anche con il pennino
• Barre degli strumenti che sposti dove vuoi, rimpicciolisci con il pizzico e metti in verticale o in orizzontale
• Accordi in notazione italiana e internazionale e segno metronomico
• Versioni precedenti delle annotazioni

PER CANTANTI
• Pronuncia e traslitterazione sotto le note (italiano, francese, tedesco, inglese, russo) e traduzione
• Vocalizzi, esercizi di respirazione, accordatore, pianoforte e registrazione

TUO E PRIVATO
• Gli spartiti restano sul tuo dispositivo: nessun account, nessuna pubblicità, nessun tracciamento
• Funziona senza connessione

Acquisto unico: nessun abbonamento.

## Grafica (in questa cartella)
- Icona 512×512: `graphics/icona-512.png`
- Immagine in evidenza 1024×500: `graphics/feature-graphic-1024x500.png`
- Screenshot veri della versione Android (6, 1080×1920): `screenshots-android-9x16/` (libreria, annotazioni, testo e pronuncia, simboli musicali, pianoforte, vocalizzi)
- Sono scattati da Francesco sul tablet Android (5 dic 2026). Caricarli come screenshot telefono e, se la Console lo chiede, anche come tablet. Consigliato rifare il n. 3 senza tastiera Android.

## Sicurezza dei dati (modulo «Sicurezza dei dati») — NON dichiarare «nessun dato raccolto»
Verificato nel codice della versione Store (5 dic 2026): alcune funzioni inviano testo a servizi esterni, solo quando l'utente le avvia.
- **Il testo scelto per la traduzione** → Google Traduttore (translate.googleapis.com, endpoint non ufficiale) e, in alternativa, MyMemory (api.mymemory.translated.net). Su Android non c'è traduzione sul dispositivo.
- **La parola cercata per le GIF** (+ chiave GIPHY dell'utente) → api.giphy.com.
- **Il nome del compositore** → it.wikipedia.org (nessun dato dell'utente).
- **OCR (lettura del testo)**: l'immagine resta sul dispositivo, ma il programma e i dati delle lingue si scaricano da cdn.jsdelivr.net.
- Tutto in HTTPS. Nessun server di FP Morelli riceve dati. Nessuna pubblicità, analisi, account.

Come compilare (da confermare con la Console e da far approvare a Francesco):
- «L'app raccoglie o condivide dati?» → **Sì**.
- Tipi di dati: **Altri contenuti generati dall'utente** (testo inviato per la traduzione) e **Cronologia delle ricerche nell'app** (ricerca GIF). Facoltativi, solo se l'utente usa la funzione. Finalità: funzionalità dell'app.
- Condivisione con terze parti: dichiararla in via prudenziale (Google, MyMemory, GIPHY). Se la Console permette l'esenzione «fornitore di servizi che tratta i dati per conto dello sviluppatore», valutare caso per caso.
- Dati criptati in transito: **Sì**. Possibilità di richiedere l'eliminazione: i dati non sono conservati da noi (rimandare ai fornitori).
- Aggiornare l'informativa privacy online con `PRIVACY_AGGIORNATA.md` **prima** di inviare.
- Lo stesso vale per l'etichetta «Privacy dell'app» su App Store Connect, attualmente «Dati non raccolti»: va riveduta (si può modificare senza nuova versione).

## Autorizzazioni (da giustificare se richiesto)
- **Microfono**: accordatore e registrazione delle prove.
- **Fotocamera**: scansione di spartiti di carta.
- **Internet**: solo per le funzioni che lo richiedono, avviate dall'utente.
- Nessuna posizione, contatti, SMS, file di tutto il dispositivo.

## Questionari
- **Classificazione contenuti (IARC)**: nessuna violenza, contenuti sessuali, gioco d'azzardo, linguaggio volgare, acquisti digitali; l'app è un lettore di spartiti. Atteso: PEGI 3 / Tutti.
- **Pubblico di destinazione**: 18+ oppure «tutti tranne bambini sotto i 13» (non è un'app per bambini).
- **Annunci**: l'app non contiene annunci.
- **App per notizie / salute / finanza / governo**: no.
- **Account richiesto per usare l'app**: no.

## Prima del rilascio
1. Pubblicare la nuova informativa (`PRIVACY_AGGIORNATA.md`): quella online non elenca i servizi esterni, cita «Apple Vision» e una «Protezione schermate» rimossa dalla 1.0.
2. Test: per un account personale nuovo, Google richiede un test chiuso con almeno **12 tester iscritti per 14 giorni consecutivi** prima di chiedere l'accesso alla produzione (controllare il requisito attuale nella Console). Servono quindi 12 persone con account Google che accettino l'invito.
3. Caricare il `.aab` firmato (vedi `ISTRUZIONI_BOT_GOOGLE_PLAY.md`), compilare le sezioni, inviare in revisione.
