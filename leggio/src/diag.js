// ============ Registro diagnostico, rilevamento chiusure anomale, memoria e protezione dei salvataggi ============
// Solo sul dispositivo: nessun invio automatico. Nei messaggi non entrano titoli, nomi, testi o annotazioni.
const Diag = {
  KEY:'fpm-diag', RUN:'fpm-run', OPEN:'fpm-opening', max:120, buf:[], lastCrash:false, _t:0,
  load(){ try{ this.buf=JSON.parse(localStorage.getItem(this.KEY)||'[]'); }catch(e){ this.buf=[]; } },
  save(){ clearTimeout(this._t); this._t=setTimeout(()=>{ try{ localStorage.setItem(this.KEY,JSON.stringify(this.buf.slice(-this.max))); }catch(e){} },400); },
  log(kind,msg,extra){
    const noise=/ResizeObserver|Script error\.?$|cancelled|AbortError/i; msg=String(msg&&msg.message||msg||''); if(noise.test(msg)) return;
    const last=this.buf[this.buf.length-1]; if(last&&last.k===kind&&last.m===msg.slice(0,200)){ last.n=(last.n||1)+1; last.t=Date.now(); this.save(); return; }
    this.buf.push({t:Date.now(),k:kind,m:msg.slice(0,200),x:extra?String(extra).slice(0,160):undefined}); if(this.buf.length>this.max) this.buf.shift(); this.save();
  },
  mem(){ try{ const m=performance.memory; return m?Math.round(m.usedJSHeapSize/1048576)+' MB di '+Math.round(m.jsHeapSizeLimit/1048576):'n.d.'; }catch(e){ return 'n.d.'; } },
  // testo per l'assistenza: senza dati personali
  report(n=40){
    const sc=typeof ST!=='undefined'&&ST.cur;
    const head=[`Mozart ${window.MozartNative&&MozartNative.app?'(app)':'(web)'} · ${navigator.platform||''} · ${navigator.language||''} · schermo ${innerWidth}x${innerHeight}@${(devicePixelRatio||1).toFixed(1)}`,
      `Memoria JS: ${this.mem()} · spartito aperto: ${sc?sc.pages+' pagine, '+Math.round((sc.size||0)/1048576)+' MB':'nessuno'}${typeof ST!=='undefined'&&ST.annotate?' · in Annota':''}`,
      `Ultima chiusura anomala: ${this.lastCrash?'sì':'no'}`];
    const rows=this.buf.slice(-n).map(e=>`${new Date(e.t).toISOString().slice(5,19).replace('T',' ')} [${e.k}]${e.n>1?' x'+e.n:''} ${e.m}${e.x?' ('+e.x+')':''}`);
    return head.join('\n')+'\n--- registro ---\n'+(rows.join('\n')||'(vuoto)');
  },
  clear(){ this.buf=[]; try{ localStorage.removeItem(this.KEY); }catch(e){} },
  // libera la memoria non indispensabile (cache pagine) quando il sistema lo chiede
  lowMemory(src){
    this.log('memoria','Avviso di memoria'+(src?' ('+src+')':''));
    try{ for(const q of pageCache.values()){ q.off.width=q.off.height=1; } pageCache.clear(); }catch(e){}
    try{ if(typeof AutoSave!=='undefined'&&AutoSave.now) AutoSave.now(); }catch(e){}
    try{ if(typeof ST!=='undefined'&&ST.cur&&!ST.annotate&&ST.cur._bytes&&ST.cur.size>30e6) ST.cur._bytes=null; }catch(e){}
  },
  init(){
    this.load();
    let prev=null; try{ prev=localStorage.getItem(this.RUN); }catch(e){}
    this.lastCrash=(prev==='1');
    if(this.lastCrash) this.log('crash','Chiusura imprevista dell\'app nella sessione precedente');
    const mark=v=>{ try{ localStorage.setItem(this.RUN,v); }catch(e){} };
    mark('1');
    document.addEventListener('visibilitychange',()=>mark(document.visibilityState==='hidden'?'bg':'1'));
    addEventListener('pagehide',()=>mark('bye'));
    addEventListener('pageshow',()=>mark('1'));
    addEventListener('error',e=>this.log('errore',e.message,(e.filename||'').split('/').pop()+':'+e.lineno));
    addEventListener('unhandledrejection',e=>this.log('promessa',e.reason));
    // se la memoria JS supera l'80% del limite (dove il browser la espone)
    setInterval(()=>{ try{ const m=performance.memory; if(m&&m.usedJSHeapSize>.8*m.jsHeapSizeLimit) this.lowMemory('heap'); }catch(e){} },15000);
    // evita che il sistema cancelli i dati dell'app (Safari web)
    try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist(); }catch(e){}
  },
  // finestra "Registro diagnostico"
  open(){
    const m=modal('Registro diagnostico',`<div class="hint">Elenco tecnico degli errori di Mozart, salvato solo su questo dispositivo. Non contiene titoli, testi o annotazioni. Se qualcosa non funziona, invialo con “Scrivici”: l'invio parte solo se lo confermi tu.</div>
      <pre id="dgPre" style="white-space:pre-wrap;font-size:11.5px;line-height:1.45;color:var(--muted);max-height:42vh;overflow:auto;user-select:text;-webkit-user-select:text"></pre>`,
      `<button class="ghostBtn" id="dgClr">${iconSvg('trash')}Svuota</button><button class="ghostBtn" id="dgCp">${iconSvg('copy')}Copia</button><button class="goldBtn" id="dgSend">${iconSvg('mail')}Invia a FPM</button>`);
    $('#dgPre',m).textContent=this.report(80);
    $('#dgClr',m).onclick=()=>{ this.clear(); $('#dgPre',m).textContent=this.report(); toast('Registro svuotato',1800); };
    $('#dgCp',m).onclick=async()=>{ try{ await navigator.clipboard.writeText(this.report(80)); toast('Copiato',1600); }catch(e){ toast('Seleziona il testo e copialo a mano',3000); } };
    $('#dgSend',m).onclick=()=>Contact.open({kind:'Segnala un problema',diag:true});
  },
};
Diag.init();
// Prima delle operazioni pesanti (unire, esportare, creare Songbook, alleggerire PDF) salva tutto: se il sistema chiude l'app, non si perde nulla.
setTimeout(()=>{
  const guard=(obj,name)=>{ try{ const f=obj[name]; if(typeof f!=='function'||f._guard) return; const g=async function(){ try{ if(typeof AutoSave!=='undefined'&&AutoSave.now) AutoSave.now(); }catch(e){} Diag.log('operazione',name); try{ return await f.apply(this,arguments); }catch(e){ Diag.log('errore',name+': '+(e&&e.message)); throw e; } }; g._guard=1; obj[name]=g; }catch(e){} };
  guard(window,'mergeSelected'); guard(window,'exportPdf');
  if(typeof Songbook!=='undefined') guard(Songbook,'build'); if(typeof ChordSheet!=='undefined') guard(ChordSheet,'import');
  guard(window,'lightenPdf');
},0);
