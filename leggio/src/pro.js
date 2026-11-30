// ============ Moduli professionali: pedaliera (23), tutorial e manuale (19), condividi (20), versioni (18), spettacolo (28) ============
const APP_URL='https://francescopaolomorelli76-lang.github.io/francesco-paolo-morelli/mozart/';
const _typing=e=>e.target&&e.target.matches&&(e.target.matches('input,textarea,select')||e.target.isContentEditable);

// ---------- 23 · Pedaliera e tastiere Bluetooth: comandi personalizzabili, prova, niente cambi doppi ----------
const Pedal={
  DEF:{next:['ArrowRight','PageDown',' ','ArrowDown'],prev:['ArrowLeft','PageUp','ArrowUp']},
  last:0, learn:null, testing:false,
  map(){ const m=(ST.settings.pedal=ST.settings.pedal||{}); return {next:m.next||this.DEF.next,prev:m.prev||this.DEF.prev}; },
  name(k){ return ({' ':'Spazio',ArrowRight:'→',ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓',PageDown:'Pag giù',PageUp:'Pag su',Enter:'Invio'})[k]||k; },
  action(k){ const m=this.map(); return m.next.includes(k)?'next':m.prev.includes(k)?'prev':null; },
  init(){
    addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey) return;
      if(this.learn){ e.preventDefault(); e.stopImmediatePropagation(); this.learn(e.key); return; }
      if(_typing(e)) return;
      const a=this.action(e.key); if(!a) return;
      if(this.testing){ e.preventDefault(); e.stopImmediatePropagation(); const el=$('#pdTest'); if(el) el.innerHTML=`Tasto <kbd>${esc(this.name(e.key))}</kbd> → <b>${a==='next'?'pagina successiva':'pagina precedente'}</b>`; return; }
      if(Zoom.z>1.02&&e.key.startsWith('Arrow')) return;        // con la pagina ingrandita le frecce spostano
      if(!ST.cur||$('.modal')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const now=Date.now(); if(e.repeat||now-this.last<260) return;   // un pedale che rimbalza non gira due pagine
      this.last=now; a==='next'?nextPage():prevPage();
    },true);
  },
  open(){
    const draw=()=>{ const mp=this.map(); const keys=(a)=>mp[a].map(k=>`<kbd>${esc(this.name(k))}</kbd>`).join(' ');
      $('#pdBox').innerHTML=`
      <div class="hint">Collega la pedaliera dalle Impostazioni di sistema → Bluetooth. Le pedaliere per musicisti si comportano come una tastiera: premono un tasto per pagina. Una normale tastiera Bluetooth funziona allo stesso modo.</div>
      <div class="toolRow" style="width:100%"><span style="flex:1"><b>Pagina successiva</b><br>${keys('next')}</span><button class="ghostBtn" data-set="next">Assegna</button></div>
      <div class="toolRow" style="width:100%"><span style="flex:1"><b>Pagina precedente</b><br>${keys('prev')}</span><button class="ghostBtn" data-set="prev">Assegna</button></div>
      <div id="pdTest" class="hint" style="margin-top:8px;font-size:14px">Premi un tasto o un pedale per provarlo: qui vedi cosa fa (la pagina non gira).</div>
      <div class="hint" style="font-size:12.5px">“Assegna”: premi il tasto o il pedale da usare; ogni assegnazione sostituisce le precedenti di quel comando. Mozart ignora i ripetuti rapidi (pedale che rimbalza). Funziona senza Internet.</div>`;
      $('#pdBox').onclick=ev=>{ const b=ev.target.closest('[data-set]'); if(!b) return; const a=b.dataset.set; b.textContent='Premi il tasto…'; this.testing=false;
        this.learn=k=>{ this.learn=null; const o=a==='next'?'prev':'next'; const mm=this.map(); if(['Escape','Tab'].includes(k)){ draw(); this.testing=true; return; } mm[o]=mm[o].filter(x=>x!==k); mm[a]=[k]; ST.settings.pedal=mm; saveSettings(); toast('Assegnato: '+this.name(k),1800); draw(); this.testing=true; }; };
    };
    const m=modal('Pedaliera e tastiere Bluetooth',`<div id="pdBox"></div>`,`<button class="ghostBtn" id="pdRst">Ripristina</button><button class="goldBtn" data-ok>${iconSvg('check')}Fatto</button>`,{onClose:()=>{this.testing=false;this.learn=null;}});
    this.testing=true; draw();
    $('#pdRst',m).onclick=()=>{ delete ST.settings.pedal; saveSettings(); draw(); };
    m.querySelector('[data-ok]').onclick=()=>{ this.testing=false; this.learn=null; closeLayers(); };
  },
};
Pedal.init();
ACTIONS.pedals=()=>{ closeSides(); Pedal.open(); };

// ---------- 19 · Tutorial iniziale e manuale con ricerca ----------
const HELP=[
  {c:'Spartiti',t:'Importare un PDF',x:'Apri la libreria (nota musicale in alto a sinistra) e tocca “Importa”: da File, AirDrop, cloud o dal Web. Con “Foto → pagina” scansioni uno spartito di carta.',a:'import'},
  {c:'Lettura',t:'Girare pagina',x:'Tocca il lato destro o sinistro, scorri lateralmente o usa una pedaliera Bluetooth. L\'effetto pagina che gira si disattiva da Impostazioni.',a:'settings'},
  {c:'Lettura',t:'Zoom',x:'Pizzica con due dita (solo zoom), poi trascina con due dita per spostare. Con la pagina ingrandita le frecce della tastiera spostano la pagina; + e − cambiano lo zoom.'},
  {c:'Lettura',t:'Barre e bordi',x:'Un tocco breve mostra o nasconde le barre. Tieni premuto sul bordo alto (barra), basso (pagine), sinistro (libreria) o destro (attrezzi).'},
  {c:'Annota',t:'Annotare',x:'Tieni premuto sulla pagina o tocca la matita. La barra di Annota scorre di lato: penna, evidenziatore, testo, lazzo, gomma, mano, figure musicali, accordi. Con Apple Pencil scrivi, con le dita zoomi.',a:'annotate'},
  {c:'Annota',t:'Evidenziatori',x:'Un solo pulsante: il primo tocco attiva l\'ultimo evidenziatore, il secondo apre colori, opacità e spessore.'},
  {c:'Annota',t:'Copia rigo, pronuncia e traduzione',x:'Seleziona un rigo di testo: puoi copiarlo sotto le note, traslitterarlo (it, fr, de, en, ru) e tradurlo. Si può seguire solo la pronuncia senza copiare.',a:'lyr'},
  {c:'Annota',t:'Accordi e metronomo',x:'In Annota → Accordi scegli la tonalità: Mozart propone gli accordi diatonici e le estensioni, in notazione italiana o internazionale, e il segno metronomico (es. semiminima = 90).'},
  {c:'Cantanti',t:'Vocalizzi, respiro e registrazioni',x:'“Per Cantanti” ha vocalizzi, esercizi di respirazione animati, accordatore e il pulsante REC.',a:'singers'},
  {c:'Cantanti',t:'Pianoforte',x:'Il pianoforte a schermo suona sempre; con una tastiera MIDI collegata (app iPad) suona anche quella.',a:'piano'},
  {c:'Libreria',t:'Setlist e Songbook',x:'Le setlist ordinano gli spartiti per prove e concerti. Con “Canto pop e Songbook” cerchi canzoni con accordi e le raccogli in un Songbook con indice.',a:'pop'},
  {c:'Libreria',t:'Backup e versioni',x:'Tutto resta sul tuo dispositivo e si salva da solo. “Versioni precedenti” ripristina le annotazioni di un momento prima. Importa anche backup forScore.',a:'versions'},
  {c:'Prove e concerti',t:'Modalità spettacolo',x:'Blocca Annota, tiene lo schermo acceso e passa a tutto schermo: la partitura non si modifica per sbaglio.',a:'showmode'},
  {c:'Prove e concerti',t:'Pedaliera Bluetooth',x:'Assegna i tasti per pagina avanti e indietro e provali.',a:'pedals'},
  {c:'Prove e concerti',t:'Timer pausa',x:'L\'orologio in alto è anche timer: conto alla rovescia con pausa e ripresa, visibile in tutto schermo.'},
  {c:'FPM',t:'Scrivici e condividi',x:'Dal pulsante FPM scrivi a FPM webdesignertech o condividi Mozart con un amico.',a:'about'},
];
const Tutorial={
  slides:[['Benvenuto in Mozart','Il leggio digitale per cantanti, cori e musicisti. Gli spartiti restano sul tuo dispositivo, anche senza Internet.'],
    ['Importa i PDF','Dalla libreria: File, AirDrop, Web o scansione con la fotocamera.'],
    ['Pagina e zoom','Tocca i lati o scorri per girare pagina. Pizzica per ingrandire; due dita per spostare.'],
    ['Annota','Tieni premuto sulla pagina: penna, evidenziatori, testo, figure musicali e accordi. Apple Pencil scrive, le dita zoomano.'],
    ['Testo, pronuncia, traduzione','Copia i righi sotto le note, traslittera e traduci. Funziona in italiano, francese, tedesco, inglese e russo.'],
    ['Per Cantanti','Vocalizzi, respirazione, pianoforte, accordatore e registrazioni.'],
    ['Al sicuro','Salvataggio automatico, versioni precedenti e backup. Trovi tutto in Attrezzi → Manuale.']],
  open(i=0){ const [h,t]=this.slides[i], n=this.slides.length;
    const m=modal(h,`<div style="font-size:18px;line-height:1.6;min-height:96px">${esc(t)}</div><div style="display:flex;gap:6px;justify-content:center;margin-top:10px">${this.slides.map((_,k)=>`<i style="width:8px;height:8px;border-radius:50%;background:${k===i?'var(--gold)':'var(--line)'}"></i>`).join('')}</div>`,
      `<button class="ghostBtn" id="tuSkip">Salta tutorial</button>${i>0?'<button class="ghostBtn" id="tuBack">Indietro</button>':''}<button class="goldBtn" id="tuNext">${i<n-1?'Avanti':'Inizia'}</button>`,{sticky:true});
    const end=()=>{ ST.settings.tutorialDone=true; saveSettings(); closeLayers(); };
    $('#tuSkip',m).onclick=end; $('#tuNext',m).onclick=()=>i<n-1?this.open(i+1):end(); const b=$('#tuBack',m); if(b) b.onclick=()=>this.open(i-1); },
  auto(){ if(ST.settings.tutorialDone) return; let k=0; const iv=setInterval(()=>{ if(++k>60){ clearInterval(iv); return; } if(!document.getElementById('splash')&&!$('.modal')){ clearInterval(iv); if(!ST.settings.tutorialDone) this.open(0); } },700); },
};
const Manual={
  open(q=''){
    const m=modal('Manuale',`<div class="field"><input id="mnQ" type="search" placeholder="Cerca una funzione…" value="${esc(q)}" aria-label="Cerca"></div><div id="mnList"></div>`,`<button class="ghostBtn" id="mnTut">Rivedi il tutorial</button><button class="goldBtn" data-ok>Chiudi</button>`);
    const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    const draw=()=>{ const w=norm($('#mnQ',m).value).split(/\s+/).filter(Boolean); const L=HELP.filter(h=>w.every(x=>norm(h.c+' '+h.t+' '+h.x).includes(x)));
      let cat=''; $('#mnList',m).innerHTML=L.map(h=>{ const hd=h.c!==cat?`<div class="eyebrow" style="margin-top:10px">${esc(h.c)}</div>`:''; cat=h.c; return hd+`<details class="toolRow" style="width:100%;display:block"><summary style="cursor:pointer;font-weight:700">${esc(h.t)}</summary><div class="hint" style="margin-top:6px">${esc(h.x)}</div>${h.a?`<button class="ghostBtn" data-go="${h.a}" style="margin-top:6px">Apri la funzione</button>`:''}</details>`; }).join('')||'<div class="hint">Nessun risultato.</div>'; };
    draw(); $('#mnQ',m).oninput=draw;
    $('#mnList',m).onclick=e=>{ const b=e.target.closest('[data-go]'); if(!b) return; const a=ACTIONS[b.dataset.go]; closeLayers(); if(a) a(b); };
    $('#mnTut',m).onclick=()=>this.tut(); m.querySelector('[data-ok]').onclick=closeLayers; },
  tut(){ closeLayers(); Tutorial.open(0); },
};
Object.assign(ACTIONS,{manual:()=>{closeSides();Manual.open();},tutorial:()=>{closeSides();Tutorial.open(0);}});

// ---------- 20 · Condividi Mozart con un amico (foglio di condivisione di sistema, nessun sblocco) ----------
const ShareApp={
  text:'Ti consiglio Mozart, il leggio digitale per cantanti, cori e musicisti.',
  async open(){
    const d={title:'Mozart',text:this.text,url:APP_URL};
    if(navigator.share){ try{ await navigator.share(d); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
    const u=encodeURIComponent(APP_URL), t=encodeURIComponent(this.text+' '+APP_URL);
    const m=modal('Condividi Mozart',`<div class="hint">Scegli come inviare il collegamento a un amico. Mozart non legge la tua rubrica né sa se il messaggio parte: apre solo l'app che scegli.</div>
      <div style="display:grid;gap:8px;margin-top:8px"><a class="toolRow gold" target="_blank" rel="noopener" href="https://wa.me/?text=${t}">WhatsApp</a><a class="toolRow gold" target="_blank" rel="noopener" href="https://t.me/share/url?url=${u}&text=${encodeURIComponent(this.text)}">Telegram</a><a class="toolRow gold" href="sms:?&body=${t}">SMS</a><a class="toolRow gold" href="mailto:?subject=${encodeURIComponent('Mozart')}&body=${t}">Email</a><button class="toolRow gold" id="saCp">Copia il collegamento</button></div>`);
    $('#saCp',m).onclick=async()=>{ try{ await navigator.clipboard.writeText(APP_URL); toast('Collegamento copiato',2000); }catch(e){ toast(APP_URL,4000); } };
  },
};
ACTIONS.shareapp=()=>{ closeSides(); ShareApp.open(); };

// ---------- 18 · Versioni precedenti delle annotazioni ----------
const Versions={
  MAX:10, MIN:4*60e3, last:0,
  async list(){ return ST.cur?((await DB.get('ver:'+ST.cur.id))||[]):[]; },
  async snap(why,force){
    if(!ST.cur||!ST.ann) return; const json=JSON.stringify(ST.ann); if(json.length<5||json==='{}'||json.length>4e6) return;
    const L=await this.list(); if(L.length&&L[L.length-1].j===json) return;
    if(!force&&Date.now()-this.last<this.MIN) return; this.last=Date.now();
    L.push({t:Date.now(),w:why||'automatica',j:json}); while(L.length>this.MAX) L.shift(); await DB.set('ver:'+ST.cur.id,L);
  },
  async open(){
    if(!ST.cur) return toast('Apri prima uno spartito'); const L=(await this.list()).slice().reverse();
    const cnt=v=>{ try{ const a=JSON.parse(v.j); let n=0; for(const k in a) n+=a[k].length; return n; }catch(e){ return 0; } };
    const m=modal('Versioni precedenti',`<div class="hint">Mozart conserva fino a ${this.MAX} copie delle annotazioni di questo spartito (ogni pochi minuti e prima di ogni ripristino). Il PDF originale non viene mai toccato.</div>
      ${L.length?L.map((v,i)=>`<div class="toolRow" style="width:100%"><span style="flex:1"><b>${new Date(v.t).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</b><br><small style="color:var(--muted)">${cnt(v)} segni · ${esc(v.w)}</small></span><button class="ghostBtn" data-r="${i}">Ripristina</button></div>`).join(''):'<div class="hint">Ancora nessuna versione: se ne crea una dopo qualche minuto di annotazioni.</div>'}`,
      `<button class="ghostBtn" id="vsNow">Salva ora una versione</button><button class="goldBtn" data-ok>Chiudi</button>`);
    $('#vsNow',m).onclick=async()=>{ await this.snap('manuale',true); this.open(); toast('Versione salvata',1600); };
    m.querySelector('[data-ok]').onclick=closeLayers;
    m.onclick=async e=>{ const b=e.target.closest('[data-r]'); if(!b) return; const v=L[+b.dataset.r]; await this.snap('prima del ripristino',true);
      try{ ST.ann=JSON.parse(v.j); if(ST.annotate) Anno.hist={}; DB.set('ann:'+ST.cur.id,ST.ann); Anno.redraw(); closeLayers(); toast('Annotazioni ripristinate',2200); }catch(err){ toast('Versione non leggibile',2600); } };
  },
};
ACTIONS.versions=()=>{ closeSides(); Versions.open(); };
setTimeout(()=>{ try{ const f=AutoSave.now; AutoSave.now=function(){ try{ Versions.snap('automatica'); }catch(e){} return f.apply(this,arguments); }; }catch(e){}
  try{ const x=Anno.exit; Anno.exit=function(){ const r=x.apply(this,arguments); try{ Versions.snap('fine annotazioni',true); }catch(e){} return r; }; }catch(e){}
},0);

// ---------- 28 · Modalità spettacolo ----------
const ShowMode={
  on:false, lock:null,
  async toggle(on){ this.on=on==null?!this.on:on; document.body.classList.toggle('showmode',this.on);
    try{ if(this.on){ if(ST.annotate) Anno.exit(true); if(navigator.wakeLock) this.lock=await navigator.wakeLock.request('screen'); } else if(this.lock){ this.lock.release(); this.lock=null; } }catch(e){}
    try{ if(window.MozartNative) MozartNative.keepAwake(this.on); }catch(e){}
    try{ FS.immersive(this.on); }catch(e){}
    toast(this.on?'Modalità spettacolo attiva: Annota bloccato, schermo acceso':'Modalità spettacolo disattivata',2600); },
  open(){ const m=modal('Modalità spettacolo',`<div class="hint">Per prove, concerti e spettacoli: la partitura non si modifica per sbaglio.</div>
    <ul class="hint" style="margin:6px 0 6px 18px"><li>Annota bloccato</li><li>Schermo sempre acceso (se il dispositivo lo consente)</li><li>Tutto schermo veloce, con timer pausa e pedaliera</li><li>Tutto funziona senza Internet</li></ul>
    <div class="hint">Per uscire: tieni premuto un bordo e tocca “Esci dalla modalità spettacolo”, oppure riapri questa finestra.</div>`,`<button class="goldBtn" id="smGo">${this.on?'Disattiva':'Attiva'}</button>`);
    $('#smGo',m).onclick=()=>{ closeLayers(); this.toggle(); }; },
};
ACTIONS.showmode=()=>{ closeSides(); ShowMode.open(); };
setTimeout(()=>{ try{ const e0=Anno.enter; Anno.enter=function(){ if(ShowMode.on){ toast('Modalità spettacolo: Annota è bloccato. Disattivala per annotare.',2800); return; } return e0.apply(this,arguments); }; }catch(e){}
  Tutorial.auto(); },0);
