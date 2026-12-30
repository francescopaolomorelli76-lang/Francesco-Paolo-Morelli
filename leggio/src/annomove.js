/* Annota: due barre (pennelli / funzioni) semitrasparenti, spostabili anche ai lati, rimpicciolibili.
   Dopo lo spostamento si allineano e non si sovrappongono. Si possono bloccare in Impostazioni. */
(function(){
  const bar=document.getElementById('annobar'), tools=document.getElementById('annoTools'); if(!bar||!tools) return;
  bar.after(tools);
  const KEY='mozart.annoPos2', SC=[1,.8,.62,.48], GAP=6;
  let pos={}; try{ pos=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){}
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(pos)); }catch(e){} };
  const unlocked=()=>{ try{ return ST.settings.annoMove!==false; }catch(e){ return true; } };
  const panels=()=>[...tools.querySelectorAll(':scope>.presetScroll,:scope>.toolFixed')];
  const kOf=el=>el.classList.contains('presetScroll')?'p':'f';
  const minY=()=>bar.offsetHeight+4;
  const top0=()=>bar.offsetHeight+6;
  const hit=(a,b)=>a.left<b.right+GAP&&a.right+GAP>b.left&&a.top<b.bottom+GAP&&a.bottom+GAP>b.top;

  let dS=1;                                    // scala iniziale: si adatta alla larghezza dello schermo
  const cw=el=>Math.max(el.scrollWidth,el.offsetWidth);
  function fitScale(){                         // le due barre affiancate devono starci in proporzione allo schermo
    const ps=panels(); dS=1; if(ps.length<2) return;
    for(const s of SC){ ps.forEach(p=>{ p.classList.remove('v'); p.style.setProperty('--ps',s); });
      if(ps.reduce((a,p)=>a+cw(p),0)+GAP+12<=innerWidth){ dS=s; return; } }
    dS=SC[SC.length-1];
  }
  function autoPos(el,w,h){                    // posizione iniziale senza sovrapposizioni
    const ps=panels(), W=innerWidth,H=innerHeight, first=ps[0]===el;
    if(first) return {x:6,y:top0()};
    const a=ps[0].getBoundingClientRect();
    const c=[[a.right+GAP,a.top],[a.left,a.bottom+GAP],[a.left-w-GAP,a.top],[a.left,a.top-h-GAP]];
    for(const [x,y] of c) if(x>=0&&y>=minY()&&x+w<=W&&y+h<=H) return {x,y};
    return {x:a.left,y:a.bottom+GAP};
  }
  function place(el){                         // posizione salvata (o iniziale) + limiti dello schermo
    const k=kOf(el), p=unlocked()?pos[k]:null;
    el.classList.toggle('v',!!(p&&p.v)); el.classList.remove('r');
    el.style.setProperty('--ps',(p&&p.s)||dS);
    const W=innerWidth,H=innerHeight,w=Math.min(cw(el),W),h=el.offsetHeight;
    let x,y; if(p){ x=p.x; y=p.y; } else { const a=autoPos(el,w,h); x=a.x; y=a.y; }
    y=Math.min(Math.max(minY(),y),Math.max(minY(),H-h-4)); x=Math.min(Math.max(0,x),Math.max(0,W-Math.min(el.offsetWidth,W)-4));
    el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px');
  }
  // Se una barra viene lasciata sopra l'altra, si "include": si aggancia a filo accanto all'altra e fanno un blocco unico.
  // Altrimenti resta esattamente dove l'hai lasciata.
  function settle(el){
    const other=panels().find(o=>o!==el); if(!other) return;
    const W=innerWidth,H=innerHeight; const r=el.getBoundingClientRect(), o=other.getBoundingClientRect(), w=r.width,h=r.height;
    const k=kOf(el), s=(pos[k]&&pos[k].s)||dS; let x=r.left,y=r.top;
    const inter=r.left<o.right&&r.right>o.left&&r.top<o.bottom&&r.bottom>o.top;
    if(inter){
      const cx=r.left+w/2, cy=r.top+h/2, ocx=o.left+o.width/2, ocy=o.top+o.height/2;
      const horiz=Math.abs(cx-ocx)/(o.width+w)>Math.abs(cy-ocy)/(o.height+h);          // più spostata di lato o in verticale
      if(horiz) { x=cx<ocx?o.left-w:o.right; y=Math.abs(r.top-o.top)<24?o.top:y; }
      else      { y=cy<ocy?o.top-h:o.bottom; x=Math.abs(r.left-o.left)<24?o.left:x; }
    }
    x=Math.min(Math.max(0,x),Math.max(0,W-w)); y=Math.min(Math.max(minY(),y),Math.max(minY(),H-h));
    pos[k]={x:Math.round(x),y:Math.round(y),v:el.classList.contains('v'),r:false,s}; el.classList.remove('r');
    el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px'); save();
  }

  function grip(el){
    if(el.querySelector(':scope>.pGrip')) return;
    const k=kOf(el);
    const g=document.createElement('div'); g.className='pGrip';
    g.innerHTML='<div class="pH" title="Trascina per spostare (doppio tocco: posizione iniziale)"><i></i></div><div class="pB"><button class="pSz" type="button" aria-label="Rimpicciolisci / ingrandisci la barra"></button><button class="pOr" type="button" aria-label="Barra verticale o orizzontale"></button></div>'; el.prepend(g);
    const h=g.querySelector('.pH'), sz=g.querySelector('.pSz'), orb=g.querySelector('.pOr');
    const lab=()=>{ const s=(pos[k]&&pos[k].s)||dS; sz.textContent=s<=SC[SC.length-1]?'+':'−'; };
    const labO=()=>{ orb.textContent=el.classList.contains('v')?'⇄':'⇅'; orb.title=el.classList.contains('v')?'Metti in orizzontale':'Metti in verticale'; }; labO();
    orb.addEventListener('click',e=>{ e.stopPropagation(); const r=el.getBoundingClientRect(); const v=!el.classList.contains('v');
      pos[k]={x:Math.round(r.left),y:Math.round(r.top),v,r:false,s:(pos[k]&&pos[k].s)||dS}; el.classList.remove('r'); save(); place(el); settle(el); labO(); });
    sz.addEventListener('click',e=>{ e.stopPropagation(); const r=el.getBoundingClientRect();
      const p=pos[k]=pos[k]||{x:Math.round(r.left),y:Math.round(r.top),v:el.classList.contains('v'),r:el.classList.contains('r')};
      p.s=SC[(SC.indexOf(p.s||1)+1)%SC.length]; save(); lab(); place(el); settle(el); });
    let drag=false,dx=0,dy=0,sx=0,sy=0,moved=false,lastTap=0,pend=null,raf=0,st=null;
    const flush=()=>{ raf=0; if(!pend) return; el.style.setProperty('--px',(pend[0]-dx)+'px'); el.style.setProperty('--py',(pend[1]-dy)+'px'); pend=null; };
    const begin=(cx,cy)=>{ const r=el.getBoundingClientRect(); drag=true; moved=false; sx=cx; sy=cy; dx=cx-r.left; dy=cy-r.top;
      el.classList.remove('r'); el.classList.add('drg'); el.style.setProperty('--px',r.left+'px'); el.style.setProperty('--py',r.top+'px'); };
    const move=(cx,cy)=>{ if(!drag) return; if(Math.abs(cx-sx)+Math.abs(cy-sy)>6) moved=true; pend=[cx,cy]; if(!raf) raf=requestAnimationFrame(flush); };
    const finish=()=>{ if(!drag) return; drag=false; if(raf){ cancelAnimationFrame(raf); raf=0; } flush(); el.classList.remove('drg');
      if(!moved){ place(el); return false; }
      const s=(pos[k]&&pos[k].s)||dS; const r=el.getBoundingClientRect();
      pos[k]={x:Math.round(r.left),y:Math.round(r.top),v:el.classList.contains('v'),r:false,s}; place(el); settle(el); labO(); return true; };
    const stop=()=>{ if(!st) return; clearTimeout(st.t); removeEventListener('pointermove',onPM,true); removeEventListener('pointerup',onPU,true); removeEventListener('pointercancel',onPU,true); removeEventListener('blur',onPU); };
    const onPM=e=>{ if(!st||e.pointerId!==st.id) return; const ddx=e.clientX-st.x0, ddy=e.clientY-st.y0;
      if(st.mode==='wait'&&Math.abs(ddx)+Math.abs(ddy)>8){
        const scrollable=el.scrollWidth>el.clientWidth+2&&!el.classList.contains('v');
        if(e.pointerType==='mouse'||!scrollable){ clearTimeout(st.t); st.mode='drag'; begin(st.x0,st.y0); }
        else { clearTimeout(st.t); st.mode='scroll'; } }
      if(st.mode==='scroll') el.scrollLeft=st.sl-ddx;
      else if(st.mode==='drag'){ e.preventDefault(); move(e.clientX,e.clientY); } };
    const onPU=e=>{ if(!st) return; if(e&&e.pointerId!==undefined&&e.pointerId!==st.id) return;
      const was=st; stop(); st=null; const did=finish();
      if(did){ const sup=ev=>{ ev.stopPropagation(); ev.preventDefault(); }; el.addEventListener('click',sup,true); setTimeout(()=>el.removeEventListener('click',sup,true),80); }
      else if(was.onH&&was.mode==='drag'){ const t=Date.now(); if(t-lastTap<500){ lastTap=0; delete pos[k]; save(); setup(); } else lastTap=t; } };
    // tieni premuto (o trascina) in un punto QUALSIASI della barra per spostarla; un tocco veloce usa il pulsante
    el.addEventListener('pointerdown',e=>{ if(!unlocked()) return;
      if(st&&e.pointerId!==st.id){ stop(); st=null; if(drag){ drag=false; el.classList.remove('drg'); place(el); } return; }   // secondo dito = pizzico
      if(el.classList.contains('pinching')||e.target.closest('.pB')) return;
      if(e.pointerType==='mouse'&&e.button!==0) return;
      const onH=!!e.target.closest('.pH'); st={id:e.pointerId,x0:e.clientX,y0:e.clientY,mode:onH?'drag':'wait',sl:el.scrollLeft,onH};
      if(onH){ e.preventDefault(); begin(e.clientX,e.clientY); }
      else st.t=setTimeout(()=>{ if(st&&st.mode==='wait'){ st.mode='drag'; begin(st.x0,st.y0); try{ navigator.vibrate&&navigator.vibrate(12); }catch(_){} } },300);
      addEventListener('pointermove',onPM,true); addEventListener('pointerup',onPU,true); addEventListener('pointercancel',onPU,true); addEventListener('blur',onPU); });
    el.addEventListener('contextmenu',e=>e.preventDefault());
    document.addEventListener('visibilitychange',()=>{ if(document.hidden&&st){ onPU({pointerId:st.id}); } });
  }
  function pinch(el){
    const k=kOf(el), pts=new Map(); let d0=0,s0=1,on=false;
    const dist=()=>{ const [a,b]=[...pts.values()]; return Math.hypot(a.x-b.x,a.y-b.y); };
    el.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch'||!unlocked()) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pts.size===2){ on=true; d0=dist()||1; s0=(pos[k]&&pos[k].s)||dS; el.classList.add('pinching'); } },true);
    el.addEventListener('pointermove',e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(on&&pts.size>=2){ const s=Math.min(1.3,Math.max(.4,s0*dist()/d0)); el.style.setProperty('--ps',s.toFixed(3)); el.dataset.ps=s; } },true);
    const up=e=>{ if(!pts.delete(e.pointerId)) return;
      if(on&&pts.size<2){ on=false; el.classList.remove('pinching'); const s=+el.dataset.ps||s0; const r=el.getBoundingClientRect();
        pos[k]=Object.assign(pos[k]||{x:Math.round(r.left),y:Math.round(r.top),v:el.classList.contains('v'),r:false},{s:+s.toFixed(2)}); save(); place(el); settle(el); el.querySelector('.pSz')&&(el.querySelector('.pSz').textContent=s<=.5?'+':'−'); } };
    el.addEventListener('pointerup',up,true); el.addEventListener('pointercancel',up,true);
    el.addEventListener('click',e=>{ if(el.classList.contains('pinching')){ e.stopPropagation(); e.preventDefault(); } },true);
  }
  const joined=()=>{ try{ return !!ST.settings.annoJoin; }catch(e){ return false; } };
  function applyJoin(){
    const j=joined(); document.body.classList.toggle('annoJoin',j);
    const btn=document.getElementById('annoJoinBtn'); if(btn) btn.classList.toggle('on',j);
    if(j){ if(tools.parentNode!==bar) bar.appendChild(tools); panels().forEach(el=>{ el.classList.remove('v','r','drg'); }); }
    else if(tools.previousElementSibling!==bar) bar.after(tools);
    setup();
  }
  function setup(){
    if(joined()){ document.body.classList.add('annoJoin'); return; }
    tools.classList.toggle('locked',!unlocked());
    const ps=panels(); if(!ps.some(p=>pos[kOf(p)])||!unlocked()) fitScale();
    ps.forEach(el=>{ grip(el); if(!el.dataset.pn){ el.dataset.pn=1; pinch(el); } place(el); });
    if(ps.length>1&&unlocked()&&ps.every(p=>pos[kOf(p)])) settle(ps[1]);
  }
  window.AnnoBars={ refresh:setup, applyJoin, reset(){ pos={}; save(); setup(); } };
  const o=Anno.buildBar; Anno.buildBar=function(){ const r=o.apply(this,arguments); setup(); return r; };
  new MutationObserver(()=>{ if(bar.classList.contains('open')) setup(); }).observe(bar,{attributes:true,attributeFilter:['class']});
  if(joined()) setTimeout(applyJoin,0);
  addEventListener('resize',setup); addEventListener('orientationchange',()=>setTimeout(setup,200));
})();
