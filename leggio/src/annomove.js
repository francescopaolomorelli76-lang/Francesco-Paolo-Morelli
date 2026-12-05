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
    el.classList.toggle('v',!!(p&&p.v)); el.classList.toggle('r',p?!!p.r:k==='f');
    el.style.setProperty('--ps',(p&&p.s)||1);
    const W=innerWidth,H=innerHeight,w=el.offsetWidth,h=el.offsetHeight;
    let x=p?p.x:6, y=p?p.y:top0()+(k==='f'&&innerWidth<1500?66:0);
    y=Math.min(Math.max(minY(),y),Math.max(minY(),H-h-4)); x=Math.min(Math.max(0,x),Math.max(0,W-Math.min(w,W)-4));
    el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px');
  }
  // allinea ai bordi dell'altra barra e, se si sovrappongono, sposta quella appena mossa nel punto libero più vicino
  function settle(el){
    const other=panels().find(o=>o!==el); if(!other) return;
    const W=innerWidth,H=innerHeight; let r=el.getBoundingClientRect(); const o=other.getBoundingClientRect(), w=r.width,h=r.height;
    let x=r.left,y=r.top;
    if(Math.abs(y-o.top)<14&&!el.classList.contains('v')) y=o.top;
    if(Math.abs(x-o.left)<14&&el.classList.contains('v')===other.classList.contains('v')) x=o.left;
    if(Math.abs(y+h-(o.top+o.height))<14&&!el.classList.contains('v')) y=o.top+o.height-h;
    const box=(x,y)=>({left:x,top:y,right:x+w,bottom:y+h});
    const ok=(x,y)=>x>=0&&y>=minY()&&x+w<=W&&y+h<=H&&!hit(box(x,y),o);
    if(!ok(x,y)){
      const c=[[o.left-w-GAP,y],[o.right+GAP,y],[x,o.top-h-GAP],[x,o.bottom+GAP],[o.left-w-GAP,o.top],[o.right+GAP,o.top],[o.left,o.top-h-GAP],[o.left,o.bottom+GAP]]
        .map(([cx,cy])=>[Math.min(Math.max(0,cx),Math.max(0,W-w)),Math.min(Math.max(minY(),cy),Math.max(minY(),H-h))])
        .filter(([cx,cy])=>ok(cx,cy)).sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y));
      if(c.length){ x=c[0][0]; y=c[0][1]; }
      else { x=Math.min(Math.max(0,x),Math.max(0,W-w)); y=Math.min(Math.max(minY(),o.bottom+GAP),Math.max(minY(),H-h)); }   // ultima risorsa: sotto l'altra, anche se stretta
    }
    const k=kOf(el); const s=(pos[k]&&pos[k].s)||1;
    pos[k]={x:Math.round(x),y:Math.round(y),v:el.classList.contains('v'),r:false,s}; el.classList.remove('r');
    el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px'); save();
  }

  function grip(el){
    if(el.querySelector(':scope>.pGrip')) return;
    const k=kOf(el);
    const g=document.createElement('div'); g.className='pGrip';
    g.innerHTML='<div class="pH" title="Trascina per spostare (doppio tocco: posizione iniziale)"><i></i></div><button class="pSz" type="button" aria-label="Rimpicciolisci / ingrandisci la barra"></button>'; el.prepend(g);
    const h=g.querySelector('.pH'), sz=g.querySelector('.pSz');
    const lab=()=>{ const s=(pos[k]&&pos[k].s)||1; sz.textContent=s<=SC[SC.length-1]?'+':'−'; };
    lab();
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
      const r=el.getBoundingClientRect(), W=innerWidth, M=70; let v=false,rr=false,x=r.left,y=r.top;
      if(r.left<M){ v=true; x=GAP; } else if(W-r.right<M){ v=true; rr=true; }
      el.classList.toggle('v',v); el.classList.toggle('r',rr);
      const s=(pos[k]&&pos[k].s)||1;
      el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px');
      const r2=el.getBoundingClientRect(); if(!v&&r2.bottom>innerHeight-M) y=innerHeight-r2.height-GAP;
      pos[k]={x:Math.round(x),y:Math.round(y),v,r:rr,s}; place(el);
      if(rr){ const o=panels().find(q=>q!==el); if(o&&hit(el.getBoundingClientRect(),o.getBoundingClientRect())){ el.classList.remove('r'); pos[k].r=false; pos[k].x=Math.max(0,innerWidth-el.offsetWidth-GAP); place(el); } }
      settle(el); };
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
  function setup(){
    tools.classList.toggle('locked',!unlocked());
    panels().forEach(el=>{ grip(el); place(el); });
    const ps=panels(); if(ps.length>1&&unlocked()) settle(ps[1]);
  }
  window.AnnoBars={ refresh:setup, reset(){ pos={}; save(); setup(); } };
  const o=Anno.buildBar; Anno.buildBar=function(){ const r=o.apply(this,arguments); setup(); return r; };
  new MutationObserver(()=>{ if(bar.classList.contains('open')) setup(); }).observe(bar,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',setup); addEventListener('orientationchange',()=>setTimeout(setup,200));
})();
