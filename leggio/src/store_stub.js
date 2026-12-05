// ============ Versione App Store: segnaposto senza accesso a siti esterni ============
// In questa compilazione il codice delle funzioni da siti terzi (importazione da link, ricerca brani) NON è presente.
// Questi due oggetti servono solo perché il resto dell'app non trovi nomi mancanti: non fanno nessuna richiesta di rete.
const WebImport = { target:'new', open(){ toast('Funzione non disponibile in questa versione',2800); }, go(){}, get(){ return Promise.reject(new Error('non disponibile')); } };
const PopSong = { open(){ toast('Funzione non disponibile in questa versione',2800); }, auto(){} };
