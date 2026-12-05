# Istruzioni per Claude
Vedi anche `mozart-master/` (documentazione di recupero e report MASTER 2027).

- Rispondi sempre in italiano, in tutti i messaggi in chat.
- Progetto: app Mozart (leggio digitale FPM) in `leggio/` e app iOS in `mozart-ios/`.
- Leggi `MOZART-RIEPILOGO.md` per lo stato del progetto e il lavoro già fatto.
- Siti con musica: la musica deve partire da sola appena l'utente scorre la pagina (con dissolvenza in entrata). I browser bloccano l'audio senza un gesto dell'utente: provare a ogni scroll/wheel e, se bloccato, mostrare un invito "Tocca per la musica" e ripartire al primo tocco, clic o tasto. Il lettore deve avere sempre pausa; se l'utente mette in pausa, non farla ripartire da sola.

## Protocollo di lavoro Mozart (deciso dal proprietario, 5 dic 2026)
- Claude dice sempre COSA correggere e COME, in italiano, con passi concreti; il bot (Grok) esegue su App Store Connect, Xcode e GitHub; Claude verifica con l'esito riportato.
- Ogni correzione: causa trovata → modifica → prova (browser/CI) → build con numero +1 → prova su iPad in TestFlight → solo dopo, scelta della build nella scheda.
- "Compila" non significa "funziona": i tocchi, le annotazioni e il tutorial si provano su iPad vero.
- Mai inviare in revisione senza via libera esplicito di Francesco. Mai chiavi/segreti in chat o nel repository.
- Dopo ogni sessione aggiornare `MOZART-RIEPILOGO.md` (stato, build in TestFlight, problemi aperti) così il lavoro continua anche in una nuova sessione.
