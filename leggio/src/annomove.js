/* Barra Annota trascinabile: maniglia sul bordo, la barra si sposta in verticale dove serve. Doppio tocco = torna in alto. */
(function(){
  const bar=document.getElementById('annobar'); if(!bar) return;
  const KEY='mozart.annoY';
  const grip=document.createElement('div'); grip.id='annoGrip'; grip.title='Trascina per spostare la barra (doppio tocco: in alto)'; grip.setAttribute('aria-label','Sposta la barra strumenti');
  grip.innerHTML='<i></i>'; bar.appendChild(grip);
  const maxY=()=>Math.max(0,innerHeight-bar.offsetHeight);
  const set=(y)=>{ y=Math.min(Math.max(0,y),maxY()); bar.style.setProperty('--annoY',y+'px'); return y; };
  const save=(y)=>{ try{ localStorage.setItem(KEY,String(Math.round(y))); }catch(e){} };
  try{ const v=parseFloat(localStorage.getItem(KEY)); if(v>0) set(v); }catch(e){}
  addEventListener('resize',()=>{ const y=parseFloat(bar.style.getPropertyValue('--annoY'))||0; set(y); });
  let sy=0,y0=0,drag=false,last=0;
  grip.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); drag=true; sy=e.clientY; y0=parseFloat(bar.style.getPropertyValue('--annoY'))||0; grip.setPointerCapture(e.pointerId); bar.classList.add('moving');
    const t=Date.now(); if(t-last<600){ save(set(0)); } last=t; });
  grip.addEventListener('dblclick',()=>save(set(0)));
  grip.addEventListener('pointermove',e=>{ if(drag) set(y0+e.clientY-sy); });
  const end=()=>{ if(!drag) return; drag=false; bar.classList.remove('moving'); save(parseFloat(bar.style.getPropertyValue('--annoY'))||0); };
  grip.addEventListener('pointerup',end); grip.addEventListener('pointercancel',end);
})();
