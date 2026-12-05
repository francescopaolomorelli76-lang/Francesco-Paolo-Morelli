/* Barra Annota in due parti (pennelli / funzioni): semitrasparenti, trascinabili, anche ai lati (in colonna). Doppio tocco sulla maniglia = posizione iniziale. */
(function(){
  const bar=document.getElementById('annobar'), tools=document.getElementById('annoTools'); if(!bar||!tools) return;
  bar.after(tools);                       // le due barre escono dalla barra in alto e si muovono da sole
  const KEY='mozart.annoPos2'; let pos={}; try{ pos=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){}
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(pos)); }catch(e){} };
  const NAMES={presetScroll:'p',toolFixed:'f'};
  const top0=()=>bar.offsetHeight+6;
  function apply(el){
    const k=NAMES[el.classList.contains('presetScroll')?'presetScroll':'toolFixed']; const p=pos[k];
    el.classList.toggle('v',!!(p&&p.v)); el.classList.toggle('r',p?!!p.r:k==='f');
    const W=innerWidth,H=innerHeight; const w=el.offsetWidth,h=el.offsetHeight;
    let x=p?p.x:6, y=p?p.y:top0()+(k==='f'&&innerWidth<1500?66:0);
    y=Math.min(Math.max(0,y),Math.max(0,H-Math.min(h,H)-4)); x=Math.min(Math.max(0,x),Math.max(0,W-Math.min(w,W)-4));
    el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px'); el.style.setProperty('--ps',(p&&p.s)||1);
  }
  const SC=[1,.8,.62,.48];
  function grip(el){
    if(el.querySelector(':scope>.pGrip')) return;
    const k=el.classList.contains('presetScroll')?'p':'f';
    const g=document.createElement('div'); g.className='pGrip';
    g.innerHTML='<div class="pH" title="Trascina per spostare (doppio tocco: posizione iniziale)"><i></i></div><button class="pSz" type="button" aria-label="Rimpicciolisci / ingrandisci la barra"></button>'; el.prepend(g);
    const h=g.querySelector('.pH'), sz=g.querySelector('.pSz');
    const lab=()=>{ const s=(pos[k]&&pos[k].s)||1; sz.textContent=s<=SC[SC.length-1]?'+':'−'; el.style.setProperty('--ps',s); }; lab();
    sz.addEventListener('click',e=>{ e.stopPropagation(); const p=pos[k]=pos[k]||{x:+((el.style.getPropertyValue('--px')||'6').replace('px','')),y:+((el.style.getPropertyValue('--py')||'60').replace('px','')),v:el.classList.contains('v'),r:el.classList.contains('r')};
      const i=SC.indexOf(p.s||1); p.s=SC[(i+1)%SC.length]; save(); lab(); apply(el); });
    let drag=false,dx=0,dy=0,last=0,usingPtr=false;
    const start=(cx,cy)=>{ const t=Date.now();
      if(t-last<600){ delete pos[k]; save(); lab(); apply(el); last=0; return false; } last=t;
      const r=el.getBoundingClientRect(); drag=true; dx=cx-r.left; dy=cy-r.top;
      el.classList.remove('r'); el.style.setProperty('--px',r.left+'px'); el.style.setProperty('--py',r.top+'px'); return true; };
    const move=(cx,cy)=>{ if(!drag) return; el.style.setProperty('--px',(cx-dx)+'px'); el.style.setProperty('--py',(cy-dy)+'px'); };
    const end=()=>{ if(!drag) return; drag=false; const r=el.getBoundingClientRect(), W=innerWidth, M=70;
      let v=false,rr=false,x=r.left,y=r.top;
      if(r.left<M){ v=true; x=6; } else if(W-r.right<M){ v=true; rr=true; }
      el.classList.toggle('v',v); el.classList.toggle('r',rr);
      if(!v&&r.bottom>innerHeight-M) y=innerHeight-r.height-6;
      const s=(pos[k]&&pos[k].s)||1; pos[k]={x:Math.round(x),y:Math.round(y),v,r:rr,s}; save(); apply(el); };
    const onPM=e=>move(e.clientX,e.clientY), onPU=()=>{ removeEventListener('pointermove',onPM,true); removeEventListener('pointerup',onPU,true); removeEventListener('pointercancel',onPU,true); end(); setTimeout(()=>usingPtr=false,50); };
    h.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); usingPtr=true; if(!start(e.clientX,e.clientY)) return;
      addEventListener('pointermove',onPM,true); addEventListener('pointerup',onPU,true); addEventListener('pointercancel',onPU,true); });
    // riserva per WebView che non mandano bene i pointer events al tocco
    const tp=e=>e.touches[0]||e.changedTouches[0];
    h.addEventListener('touchstart',e=>{ if(usingPtr) return; e.preventDefault(); const t=tp(e); start(t.clientX,t.clientY); },{passive:false});
    h.addEventListener('touchmove',e=>{ if(usingPtr||!drag) return; e.preventDefault(); const t=tp(e); move(t.clientX,t.clientY); },{passive:false});
    h.addEventListener('touchend',()=>{ if(!usingPtr) end(); }); h.addEventListener('touchcancel',()=>{ if(!usingPtr) end(); });
  }
  function setup(){ tools.querySelectorAll('.presetScroll,.toolFixed').forEach(el=>{ grip(el); apply(el); }); }
  const o=Anno.buildBar; Anno.buildBar=function(){ const r=o.apply(this,arguments); setup(); return r; };
  new MutationObserver(()=>{ if(bar.classList.contains('open')) setup(); }).observe(bar,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',setup); addEventListener('orientationchange',()=>setTimeout(setup,200));
})();
