# Database (locale, IndexedDB `fpm-leggio` v1)
Store: `scores` (id, title, composer, genre, tags, bookmarks, pages, …), file PDF e annotazioni `ann:<id>` (per pagina, coordinate relative), setlist, impostazioni. Nessun backend, nessuna migrazione server. Migrazioni: incrementare la versione in `leggio/src/store.js` (`onupgradeneeded`).
Rischio noto: nessuna versione precedente/backup incrementale (Mod. 18 da fare).
