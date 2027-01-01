// ============ Versione App Store: segnaposto senza accesso a siti esterni ============
// In questa compilazione il codice delle funzioni da siti terzi (ricerca brani su siti esterni) NON è presente.
// Questi due oggetti servono solo perché il resto dell'app non trovi nomi mancanti: non fanno nessuna richiesta di rete.
const PopSong = { open(){ toast('Funzione non disponibile in questa versione',2800); }, auto(){} };
