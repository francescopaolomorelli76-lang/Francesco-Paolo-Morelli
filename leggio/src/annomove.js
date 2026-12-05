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
    el.style.setProperty('--px',x+'px'); el.style.setProperty('--py',y+'px');
  }
  function grip(el){
    if(el.querySelector(':scope>.pGrip')) return;
    const g=document.createElement('div'); g.className='pGrip'; g.title='Trascina per spostare la barra (doppio tocco: posizione iniziale)'; g.innerHTML='<i></i>'; el.prepend(g);
    const k=el.classList.contains('presetScroll')?'p':'f'; let drag=false,dx=0,dy=0,last=0;
    g.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); const t=Date.now();
      if(t-last<600){ delete pos[k]; save(); apply(el); last=0; return; } last=t;
      const r=el.getBoundingClientRect(); drag=true; dx=e.clientX-r.left; dy=e.clientY-r.top; g.setPointerCapture(e.pointerId);
      el.classList.remove('r'); el.style.setProperty('--px',r.left+'px'); el.style.setProperty('--py',r.top+'px'); });
    g.addEventListener('pointermove',e=>{ if(!drag) return; el.style.setProperty('--px',(e.clientX-dx)+'px'); el.style.setProperty('--py',(e.clientY-dy)+'px'); });
    const end=e=>{ if(!drag) return; drag=false; const r=el.getBoundingClientRect(), W=innerWidth, M=70;
      let v=false,rr=false,x=r.left,y=r.top;
      if(r.left<M){ v=true; x=6; } else if(W-r.right<M){ v=true; rr=true; }
      el.classList.toggle('v',v); el.classList.toggle('r',rr);
      if(!v&&r.bottom>innerHeight-M) y=innerHeight-r.height-6;
      pos[k]={x:Math.round(x),y:Math.round(y),v,r:rr}; save(); apply(el); };
    g.addEventListener('pointerup',end); g.addEventListener('pointercancel',end);
  }
  function setup(){ tools.querySelectorAll('.presetScroll,.toolFixed').forEach(el=>{ grip(el); apply(el); }); }
  const o=Anno.buildBar; Anno.buildBar=function(){ const r=o.apply(this,arguments); setup(); return r; };
  new MutationObserver(()=>{ if(bar.classList.contains('open')) setup(); }).observe(bar,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',setup); addEventListener('orientationchange',()=>setTimeout(setup,200));
})();
