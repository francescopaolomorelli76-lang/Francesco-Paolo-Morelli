# Sicurezza
- Nessuna chiave API né credenziale nel codice dell'app. Token Codemagic/GitHub restano fuori dal repository (variabili d'ambiente dei servizi).
- Dati utente solo sul dispositivo (IndexedDB). Nessun invio automatico di spartiti o registrazioni.
- Protezione schermate: iOS `SecureHost` (campo di testo sicuro) + oscuramento se `UIScreen.isCaptured` + avviso post-screenshot. **Limite**: non è un blocco assoluto garantito da Apple e il metodo si basa sul comportamento del sistema (non provato su dispositivo). Android: FLAG_SECURE da aggiungere (guida in `mozart-android/`). Web: impossibile.
- Ricerca web (accordi): richieste dirette dal dispositivo; rispettare i termini dei siti.
- Da fare: validazione file importati (dimensioni/PDF corrotti/archivi), audit dipendenze, offuscamento release (il codice madre resta leggibile).
