# Report dei test
Eseguiti (Chromium/Playwright, sandbox): moduli web recenti, tocco via CDP, apertura Scrivici senza errori JS.
**Non eseguiti**: iPad/iPhone reali, Android, prestazioni (RAM/CPU/batteria), partiture da centinaia di pagine, Apple Pencil, MIDI, anti-screenshot. Nessuno di questi è da considerarsi superato.

## Modulo 01 parte 1 (2026-11-30, Chromium/Playwright)
- Errore JS catturato nel registro: OK. Chiusura anomala rilevata con flag residuo (simulata con init script): OK. Finestra registro + invio a Scrivici con diagnostica: OK. `lowMemory()` eseguito senza errori.
- NON provati: avvio sicuro con spartito bloccante (libreria vuota nel sandbox), avviso memoria iOS reale, ripresa dopo kill reale su iPad, pagina bianca reale (causa sospetta: `catch{return}` in `renderPage`, ora corretto ma non confermato come causa dei crash dell'utente).

## Blocco 23/19/20/18/28 (Chromium/Playwright)
OK: tutorial automatico + avanti/salta; manuale con ricerca (anche "nessun risultato"); pedaliera: prova, assegnazione, ripristino, anti-rimbalzo con tastiera reale (3 pressioni ravvicinate = 1 pagina); versioni: 2 copie create e elencate; modalità spettacolo: attiva, blocca Annota; condivisione: finestra di ripiego.
NON provati: ripristino versione con spartito/PDF reale (pdf.js non carica nel sandbox), wake lock su iPad, navigator.share su iOS, pedali Bluetooth reali, tutorial su schermo piccolo (iPhone).
