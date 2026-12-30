// ============ Collega dispositivi: un direttore gira pagina, gli altri (fino a 8) seguono ============
// Passano SOLO il titolo, il numero di pagine e il numero di pagina (nessun file, nessun dato personale), tramite una stanza con codice a 6 cifre.
// Serve internet (anche l'hotspot di un telefono). Protocollo Realtime (Phoenix) via WebSocket, senza librerie.
const Link={
  URL:'wss://iuydwatobtrpzhotcfyd.supabase.co/realtime/v1/websocket', KEY:'sb_publishable_FjkLK2VbNArBUH9QpWamMA_63IXcSkm', MAX:8,
  id:Math.random().toString(36).slice(2,9), ws:null, role:null, room:null, follow:true, peers:{}, ref:0, hb:null, tryN:0, applying:false, hasDir:false, state:'off', lastWarn:0,
  myName(){ try{ return (localStorage.getItem('mozart.linkName')||'').slice(0,24); }catch(e){ return ''; } },
  setName(v){ v=String(v||'').trim().slice(0,24); try{ localStorage.setItem('mozart.linkName',v); }catch(e){} if(this.role&&this.state==='on') this.send({topic:this.topic(),event:'presence',payload:{type:'presence',event:'track',payload:{role:this.role,name:v,t:Date.now()}},ref:String(++this.ref)}); },
  topic(){ return 'realtime:mozart-'+this.room; },
  send(o){ try{ if(this.ws&&this.ws.readyState===1) this.ws.send(JSON.stringify(o)); }catch(e){} },
  push(event,payload){ this.send({topic:this.topic(),event:'broadcast',payload:{type:'broadcast',event,payload},ref:String(++this.ref)}); },
  count(){ return Object.keys(this.peers).length; },
  start(role,room){
    this.stop(true); this.role=role; this.room=room; this.peers={}; this.hasDir=false; this.state='connecting'; this.tryN=0; this.connect(); this.paint();
  },
  connect(){
    let ws; try{ ws=new WebSocket(this.URL+'?apikey='+this.KEY+'&vsn=1.0.0'); }catch(e){ this.fail('Connessione non riuscita'); return; }
    this.ws=ws;
    ws.onopen=()=>{ this.state='joining'; this.send({topic:this.topic(),event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:this.id},private:false}},ref:'1',join_ref:'1'});
      clearInterval(this.hb); this.hb=setInterval(()=>this.send({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++this.ref)}),25000); };
    ws.onmessage=ev=>{ let m; try{ m=JSON.parse(ev.data); }catch(e){ return; } this.onMsg(m); };
    ws.onclose=()=>{ if(this.ws!==ws) return; clearInterval(this.hb); if(!this.role) return; this.state='connecting'; this.paint();
      if(this.tryN++<8) setTimeout(()=>{ if(this.role&&this.ws===ws) this.connect(); },Math.min(8000,800*this.tryN)); else this.fail('Connessione persa'); };
    ws.onerror=()=>{};
  },
  onMsg(m){
    if(m.topic!==this.topic()) return;
    const ev=m.event, p=m.payload||{};
    if(ev==='phx_reply'&&m.ref==='1'){
      if(p.status==='ok'){ this.state='on'; this.tryN=0; this.send({topic:this.topic(),event:'presence',payload:{type:'presence',event:'track',payload:{role:this.role,name:this.myName(),t:Date.now()}},ref:String(++this.ref)}); setTimeout(()=>this.afterJoin(),900); this.paint(); }
      else this.fail('Non riesco a entrare nella stanza'); return; }
    if(ev==='presence_state'){ this.peers={}; for(const k in p){ const me=(p[k].metas||[])[0]||{}; this.peers[k]={role:me.role||'mem',name:me.name||''}; } this.checkPeers(); return; }
    if(ev==='presence_diff'){ for(const k in (p.leaves||{})) delete this.peers[k]; for(const k in (p.joins||{})){ const me=(p.joins[k].metas||[])[0]||{}; this.peers[k]={role:me.role||'mem',name:me.name||''}; } this.checkPeers(); return; }
    if(ev==='broadcast'){ const e=p.event, d=p.payload||{};
      if(e==='page'&&this.role==='mem') this.onPage(d);
      if(e==='hello'&&this.role==='dir') this.announce(); }
    if(ev==='phx_error'||ev==='phx_close') this.paint();
  },
  checkPeers(){
    const dirs=Object.entries(this.peers).filter(([,r])=>r.role==='dir').map(([k])=>k);
    this.hasDir=dirs.length>0;
    if(this.state==='on'&&this.role==='dir'&&dirs.length>1&&dirs.sort()[0]!==this.id){ this.fail('Questa stanza ha già un direttore: riprova con un altro codice'); return; }
    if(this.state==='on'&&this.role==='mem'&&this.count()>this.MAX+1&&Object.keys(this.peers).sort().indexOf(this.id)>this.MAX){ this.fail('Stanza piena: massimo '+this.MAX+' dispositivi oltre al direttore'); return; }
    this.paint();
  },
  afterJoin(){
    if(this.role==='dir'){ const dirs=Object.entries(this.peers).filter(([,r])=>r.role==='dir'); if(dirs.length>1&&dirs.map(([k])=>k).sort()[0]!==this.id){ this.fail('Questa stanza ha già un direttore: riprova con un altro codice'); return; } this.announce(); }
    else { this.push('hello',{}); if(!this.hasDir) toast('Stanza collegata: il direttore non è ancora entrato',3200); }
  },
  announce(){ if(this.role!=='dir'||this.state!=='on'||!ST.cur) return; this.push('page',{t:ST.cur.title,n:ST.cur.pages,p:ST.page}); },
  norm:s=>String(s||'').trim().toLowerCase(),
  async onPage(d){
    if(!this.follow||!d||typeof d.p!=='number') return;
    this.applying=true;
    try{
      if(ST.cur&&this.norm(ST.cur.title)===this.norm(d.t)&&ST.cur.pages===d.n){ if(ST.page!==d.p) goPage(clamp(d.p,0,d.n-1),true); }
      else { const sc=ST.scores.find(s=>this.norm(s.title)===this.norm(d.t)&&s.pages===d.n);
        if(sc) await openScore(sc.id,clamp(d.p,0,d.n-1));
        else if(Date.now()-this.lastWarn>15000){ this.lastWarn=Date.now(); toast('Il direttore usa «'+d.t+'» ('+d.n+' pagine): aprilo anche tu',4200); } }
    }catch(e){} finally{ this.applying=false; }
  },
  fail(msg){ const keep=msg; this.stop(true); toast(keep,4200); this.paint(); },
  stop(quiet){ const ws=this.ws; this.ws=null; this.role=null; this.state='off'; clearInterval(this.hb); try{ ws&&ws.close(); }catch(e){} this.peers={}; if(!quiet){ toast('Sei uscito dalla stanza',1800); this.paint(); } },
  code(){ return String(Math.floor(100000+Math.random()*900000)); },
  paint(){
    let c=$('#linkChip');
    if(!this.role){ c&&c.remove(); this.refreshModal(); return; }
    if(!c){ c=document.createElement('button'); c.id='linkChip'; c.type='button'; c.onclick=()=>this.open(); $('#app').appendChild(c); }
    const n=Math.max(0,this.count()-1), dot=this.state==='on'?'●':'○';
    c.textContent=`${dot} Stanza ${this.room} · ${this.role==='dir'?'Direttore':(this.follow?'Segui':'Libero')} · ${n}`;
    c.className=this.state==='on'?'on':'';
    this.refreshModal();
  },
  open(){
    const m=modal('Collega dispositivi','<div id="linkBody"></div>',`<button class="goldBtn" data-ok>Fatto</button>`,{id:'linkModal'});
    m.querySelector('[data-ok]').onclick=()=>closeLayers(); this.refreshModal();
  },
  refreshModal(){
    const b=$('#linkBody'); if(!b) return;
    if(document.activeElement&&/^lkName2?$/.test(document.activeElement.id)) return;   // non rovinare la scrittura del nome
    if(!this.role){
      b.innerHTML=`<p class="hint" style="font-size:14px">Il <b>direttore</b> gira pagina e tutti gli altri (fino a ${this.MAX} dispositivi) la girano con lui. Anche con la pedaliera Bluetooth.</p>
        <div class="field"><label for="lkName">Il tuo nome o strumento (lo vedono tutti): per esempio «Violino 1», «Basso», «Voce»</label><input id="lkName" maxlength="24" placeholder="Violino 1" value="${esc(this.myName())}" autocomplete="off"></div>
        <div class="field"><button class="goldBtn" id="lkDir" style="width:100%">Sono il direttore: crea la stanza</button></div>
        <div class="field"><label for="lkCode">Entro in una stanza: scrivi il codice a 6 cifre</label><div style="display:flex;gap:8px"><input id="lkCode" inputmode="numeric" maxlength="6" placeholder="123456" style="flex:1;font-size:22px;letter-spacing:.2em;text-align:center"><button class="ghostBtn" id="lkJoin">Entra</button></div></div>
        <p class="hint" style="font-size:12.5px">Serve internet (va bene anche l'hotspot di un telefono). Passano solo il titolo e il numero di pagina, mai i file. Tutti devono avere <b>lo stesso spartito</b>, con lo stesso titolo e lo stesso numero di pagine.</p>`;
      $('#lkName').oninput=()=>this.setName($('#lkName').value);
      $('#lkDir').onclick=()=>{ if(!ST.cur){ toast('Apri prima uno spartito'); return; } this.start('dir',this.code()); };
      $('#lkJoin').onclick=()=>{ const v=($('#lkCode').value||'').replace(/\D/g,''); if(v.length!==6){ toast('Il codice ha 6 cifre'); return; } this.start('mem',v); };
      return; }
    const n=Math.max(0,this.count()-1);
    const list=Object.entries(this.peers).sort((a,b)=>(a[1].role==='dir'?-1:1)-(b[1].role==='dir'?-1:1)||String(a[1].name).localeCompare(String(b[1].name))).map(([k,v])=>`<div class="toolRow" style="width:100%;cursor:default"><b style="flex:1">${esc(v.name||(v.role==='dir'?'Direttore':'Dispositivo'))}${k===this.id?' (tu)':''}</b><small style="color:var(--muted)">${v.role==='dir'?'direttore':'segue'}</small></div>`).join('');
    b.innerHTML=`<div style="text-align:center;padding:6px 0 12px"><div class="eyebrow">${this.role==='dir'?'Sei il direttore · codice stanza':'Sei collegato alla stanza'}</div><div style="font-family:var(--f-display);font-size:44px;letter-spacing:.12em;color:var(--gold-hi)">${esc(this.room)}</div>
      <div class="hint">${this.state==='on'?'Collegato':'Mi collego…'} · ${this.role==='dir'?n+' collegati':(this.hasDir?'direttore presente':'in attesa del direttore')}</div></div>
      ${this.role==='mem'?`<div class="switchRow"><div><b>Segui il direttore</b><div class="hint" style="font-size:13px">Spento: giri pagina da solo e non vieni più spostato.</div></div><button class="switch${this.follow?' on':''}" id="lkFol" role="switch" aria-checked="${this.follow}" aria-label="Segui il direttore"></button></div>`:`<button class="ghostBtn" id="lkSend" style="width:100%">Rimanda la pagina a tutti</button>`}
      <div class="field"><label for="lkName2">Il tuo nome o strumento</label><input id="lkName2" maxlength="24" placeholder="Violino 1" value="${esc(this.myName())}" autocomplete="off"></div>
      <div class="toolList" style="display:grid;gap:4px;margin:8px 0">${list}</div>
      <div class="field" style="margin-top:12px"><button class="ghostBtn" id="lkOut" style="width:100%">Esci dalla stanza</button></div>`;
    if($('#lkFol')) $('#lkFol').onclick=()=>{ this.follow=!this.follow; this.paint(); if(this.follow) this.push('hello',{}); };
    if($('#lkSend')) $('#lkSend').onclick=()=>{ this.announce(); toast('Pagina inviata',1200); };
    $('#lkName2').oninput=()=>{ clearTimeout(this._nt); const v=$('#lkName2').value; this._nt=setTimeout(()=>this.setName(v),500); };
    $('#lkOut').onclick=()=>{ this.stop(); };
  },
};
(function(){
  const g0=goPage; goPage=function(p,a){ const before=ST.page; const r=g0.apply(this,arguments); if(Link.role==='dir'&&!Link.applying&&ST.page!==before) Link.announce(); return r; };
  const o0=openScore; openScore=async function(){ const r=await o0.apply(this,arguments); if(Link.role==='dir'&&!Link.applying) Link.announce(); return r; };
})();
