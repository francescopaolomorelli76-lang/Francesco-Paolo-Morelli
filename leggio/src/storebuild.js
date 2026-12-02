// ============ Versione App Store: senza le funzioni che prelevano contenuti da siti terzi ============
// Attiva solo con MOZART_STORE=1 nella compilazione iOS. Le funzioni restano nel codice e tornano
// con un aggiornamento dell'app (nessun interruttore nascosto o a distanza), dopo aver ottenuto i permessi dei siti.
if(window.MOZART_STORE){
  document.body.classList.add('store');
  const st=document.createElement('style');
  st.textContent='[data-act="pop"],[data-act="web"],[data-m="web"],[data-src="web"],[data-s="web"],#sgTabs [data-t="pop"]{display:none!important}';
  document.head.appendChild(st);
  const soon=()=>toast('Funzione in arrivo con un prossimo aggiornamento',3000);
  ACTIONS.pop=soon; ACTIONS.web=soon;
  WebImport.open=soon; PopSong.open=soon; PopSong.auto=soon;
}
