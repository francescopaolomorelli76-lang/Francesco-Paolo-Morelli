// ============ Numero di pagina STAMPATO: se lo spartito ha copertina o indice, mostra anche la pagina scritta sul foglio ============
// Cerca un numero isolato in alto o in basso su alcune pagine (solo PDF con testo, non scansioni) e lo conferma se la differenza
// tra pagina stampata e pagina del PDF è sempre la stessa. Il risultato resta salvato nello spartito: la ricerca si fa una volta sola.
const PageNum = {
  RX:[/^(?:pag(?:ina)?\.?|p\.?|page)?\s*(\d{1,4})$/i, /^[-–—\s]*(\d{1,4})[-–—\s]*$/],
  async printedOn(doc,i){
    const pg=await doc.getPage(i+1), H=pg.getViewport({scale:1}).height, tc=await pg.getTextContent(); let best=null;
    for(const t of tc.items){ const s=(t.str||'').trim(); if(!s||s.length>9) continue; let n=null;
      for(const rx of this.RX){ const m=s.match(rx); if(m){ n=+m[1]; break; } } if(n==null) continue;
      const y=t.transform[5]/H; const edge=Math.min(y,1-y); if(edge>.09) continue;          // solo margine alto o basso
      if(!best||edge<best.edge) best={n,edge}; }
    return best?best.n:null;
  },
  async detect(doc,N){
    const idx=[]; const step=Math.max(1,Math.floor(N/24)); for(let i=0;i<N;i+=step) idx.push(i);
    const votes=new Map(); let found=0;
    for(const i of idx){ let n=null; try{ n=await this.printedOn(doc,i); }catch(e){} if(n==null) continue; found++; const off=n-(i+1); votes.set(off,(votes.get(off)||0)+1); }
    let off=null, top=0; for(const [o,c] of votes) if(c>top){ top=c; off=o; }
    const need=Math.max(2,Math.ceil(found*.6));
    if(off===null||top<need||top<Math.min(3,idx.length)||(found<3&&N>3)) return false;
    return off;
  },
  async ensure(){
    const sc=ST.cur, doc=ST.doc; if(!sc||!doc) return;
    if(sc.printedOff===undefined){ const id=sc.id; let off=false; try{ off=await this.detect(doc,sc.pages); }catch(e){}
      if(!ST.cur||ST.cur.id!==id) return; sc.printedOff=off; try{ DB.putScore(sc); }catch(e){} }
    updateChrome();
  },
  label(){ const sc=ST.cur; if(!sc||typeof sc.printedOff!=='number') return ''; const n=ST.page+1+sc.printedOff; return n>=1?n:''; },
};
(function(){
  const u0=updateChrome; updateChrome=function(){ u0.apply(this,arguments); const l=PageNum.label();
    if(l===''||l===ST.page+1) return; const sfx=` · stampata ${l}`;
    const a=$('#pageNum'); if(a) a.textContent+=sfx; const b=$('#anPg'); if(b) b.textContent+=sfx; };
  const o0=openScore; openScore=async function(){ const r=await o0.apply(this,arguments); PageNum.ensure(); return r; };
})();
