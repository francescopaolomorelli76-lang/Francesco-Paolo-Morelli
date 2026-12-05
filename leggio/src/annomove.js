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

  function place(el){                         // posizione salvata (o iniziale) + limiti dello schermo
    const k=kOf(el), p=unlocked()?pos[k]:null;
    el.classList.toggle('v',!!(p&&p.v)); el.classList.toggle('r',p?false:k==='f');
    el.style.setProperty('--ps',(p&&p.s)||1);
    const W=innerWidth,H=innerHeight,w=el.offsetWidth,h=el.offsetHeight;
    let x=p?p.x:6, y=p?p.y:top0()+(k==='f'&&innerWidth<1500?66:0);
    y=Math.min(Math.max(minY(),y),Math.max(minY(),H-h-4)); x=Math.min(Math.max(0,x),Math.max(0,W-Math.min(w,W)-4));
    el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px');
  }
  // Se una barra viene lasciata sopra l'altra, si "include": si aggancia a filo accanto all'altra e fanno un blocco unico.
  // Altrimenti resta esattamente dove l'hai lasciata.
  function settle(el){
    const other=panels().find(o=>o!==el); if(!other) return;
    const W=innerWidth,H=innerHeight; const r=el.getBoundingClientRect(), o=other.getBoundingClientRect(), w=r.width,h=r.height;
    const k=kOf(el), s=(pos[k]&&pos[k].s)||1; let x=r.left,y=r.top;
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
    const lab=()=>{ const s=(pos[k]&&pos[k].s)||1; sz.textContent=s<=SC[SC.length-1]?'+':'−'; };
    const labO=()=>{ orb.textContent=el.classList.contains('v')?'⇄':'⇅'; orb.title=el.classList.contains('v')?'Metti in orizzontale':'Metti in verticale'; }; labO();
    orb.addEventListener('click',e=>{ e.stopPropagation(); const r=el.getBoundingClientRect(); const v=!el.classList.contains('v');
      pos[k]={x:Math.round(r.left),y:Math.round(r.top),v,r:false,s:(pos[k]&&pos[k].s)||1}; el.classList.remove('r'); save(); place(el); settle(el); labO(); });
    sz.addEventListener('click',e=>{ e.stopPropagation(); const r=el.getBoundingClientRect();
      const p=pos[k]=pos[k]||{x:Math.round(r.left),y:Math.round(r.top),v:el.classList.contains('v'),r:el.classList.contains('r')};
      p.s=SC[(SC.indexOf(p.s||1)+1)%SC.length]; save(); lab(); place(el); settle(el); });
    let drag=false,dx=0,dy=0,sx=0,sy=0,moved=false,lastTap=0,usingPtr=false,pend=null,raf=0;
    const flush=()=>{ raf=0; if(!pend) return; el.style.setProperty('--px',(pend[0]-dx)+'px'); el.style.setProperty('--py',(pend[1]-dy)+'px'); pend=null; };
    const start=(cx,cy)=>{ const r=el.getBoundingClientRect(); drag=true; moved=false; sx=cx; sy=cy; dx=cx-r.left; dy=cy-r.top;
      el.classList.remove('r'); el.classList.add('drg'); el.style.setProperty('--px',r.left+'px'); el.style.setProperty('--py',r.top+'px'); };
    const move=(cx,cy)=>{ if(!drag) return; if(Math.abs(cx-sx)+Math.abs(cy-sy)>6) moved=true; pend=[cx,cy]; if(!raf) raf=requestAnimationFrame(flush); };
    const end=()=>{ if(!drag) return; drag=false; if(raf){ cancelAnimationFrame(raf); raf=0; } flush(); el.classList.remove('drg');
      if(!moved){ const t=Date.now(); if(t-lastTap<500){ lastTap=0; delete pos[k]; save(); place(el); settle(el); lab(); } else { lastTap=t; place(el); } return; }
      const s=(pos[k]&&pos[k].s)||1; const r=el.getBoundingClientRect();
      pos[k]={x:Math.round(r.left),y:Math.round(r.top),v:el.classList.contains('v'),r:false,s}; place(el); settle(el); labO(); };
    // pointer events; se il tocco si interrompe (capita su alcuni WebView) il trascinamento si chiude da solo
    const onPM=e=>move(e.clientX,e.clientY);
    const stopPtr=()=>{ removeEventListener('pointermove',onPM,true); removeEventListener('pointerup',onPU,true); removeEventListener('pointercancel',onPU,true); removeEventListener('blur',onPU); };
    const onPU=()=>{ stopPtr(); end(); setTimeout(()=>{ usingPtr=false; },60); };
    h.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); if(drag){ stopPtr(); end(); } usingPtr=true; start(e.clientX,e.clientY);
      addEventListener('pointermove',onPM,true); addEventListener('pointerup',onPU,true); addEventListener('pointercancel',onPU,true); addEventListener('blur',onPU); });
    h.addEventListener('lostpointercapture',()=>{}); 
    const tp=e=>e.touches[0]||e.changedTouches[0];
    h.addEventListener('touchstart',e=>{ if(usingPtr) return; e.preventDefault(); if(drag) end(); const t=tp(e); start(t.clientX,t.clientY); },{passive:false});
    h.addEventListener('touchmove',e=>{ if(usingPtr||!drag) return; e.preventDefault(); const t=tp(e); move(t.clientX,t.clientY); },{passive:false});
    h.addEventListener('touchend',()=>{ if(!usingPtr) end(); }); h.addEventListener('touchcancel',()=>{ if(!usingPtr) end(); });
    document.addEventListener('visibilitychange',()=>{ if(document.hidden&&drag){ stopPtr(); end(); } });
  }
  function pinch(el){
    const k=kOf(el), pts=new Map(); let d0=0,s0=1,on=false;
    const dist=()=>{ const [a,b]=[...pts.values()]; return Math.hypot(a.x-b.x,a.y-b.y); };
    el.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch'||!unlocked()) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pts.size===2){ on=true; d0=dist()||1; s0=(pos[k]&&pos[k].s)||1; el.classList.add('pinching'); } },true);
    el.addEventListener('pointermove',e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(on&&pts.size>=2){ const s=Math.min(1.3,Math.max(.4,s0*dist()/d0)); el.style.setProperty('--ps',s.toFixed(3)); el.dataset.ps=s; } },true);
    const up=e=>{ if(!pts.delete(e.pointerId)) return;
      if(on&&pts.size<2){ on=false; el.classList.remove('pinching'); const s=+el.dataset.ps||s0; const r=el.getBoundingClientRect();
        pos[k]=Object.assign(pos[k]||{x:Math.round(r.left),y:Math.round(r.top),v:el.classList.contains('v'),r:false},{s:+s.toFixed(2)}); save(); place(el); settle(el); el.querySelector('.pSz')&&(el.querySelector('.pSz').textContent=s<=.5?'+':'−'); } };
    el.addEventListener('pointerup',up,true); el.addEventListener('pointercancel',up,true);
    el.addEventListener('click',e=>{ if(el.classList.contains('pinching')){ e.stopPropagation(); e.preventDefault(); } },true);
  }
  function setup(){
    tools.classList.toggle('locked',!unlocked());
    panels().forEach(el=>{ grip(el); if(!el.dataset.pn){ el.dataset.pn=1; pinch(el); } place(el); });
    const ps=panels(); if(ps.length>1&&unlocked()) settle(ps[1]);
  }
  window.AnnoBars={ refresh:setup, reset(){ pos={}; save(); setup(); } };
  const o=Anno.buildBar; Anno.buildBar=function(){ const r=o.apply(this,arguments); setup(); return r; };
  new MutationObserver(()=>{ if(bar.classList.contains('open')) setup(); }).observe(bar,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',setup); addEventListener('orientationchange',()=>setTimeout(setup,200));
})();
