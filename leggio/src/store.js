// Archivio locale (IndexedDB) con ripiego in memoria.
const DB = {
  db:null, mem:{scores:new Map(), kv:new Map()},
  async open(){
    try{
      this.db = await new Promise((res,rej)=>{
        const r=indexedDB.open('fpm-leggio',1);
        r.onupgradeneeded=()=>{const d=r.result; if(!d.objectStoreNames.contains('scores'))d.createObjectStore('scores',{keyPath:'id'}); if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');};
        r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error);
        setTimeout(()=>rej(new Error('timeout')),4000);
      });
    }catch(e){ this.db=null; }
  },
  // un salvataggio fallito (memoria piena, archivio bloccato) non deve passare inosservato
  _fail(store,mode,err){ try{ Diag.log('archivio',(mode==='readwrite'?'Scrittura':'Lettura')+' non riuscita in '+store+': '+(err&&(err.name||err.message)||'errore')); if(mode==='readwrite'&&Date.now()-(this._w||0)>20000){ this._w=Date.now(); window.toast&&toast('Attenzione: non riesco a salvare. Libera spazio sul dispositivo ed esporta un backup.',5200); } }catch(e){} },
  _req(store,mode,fn){
    if(!this.db) return Promise.resolve(undefined);
    return new Promise(res=>{
      try{const t=this.db.transaction(store,mode);const r=fn(t.objectStore(store));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>{ DB._fail(store,mode,t.error); res(undefined); };t.onabort=()=>{ DB._fail(store,mode,t.error); res(undefined); };}catch(e){ DB._fail(store,mode,e); res(undefined)}
    });
  },
  // Le schede degli spartiti (leggere) sono separate dai PDF (pesanti, in 'pdf:<id>'):
  // la libreria non tiene in memoria tutti i PDF, così l'app non si blocca con tanti spartiti.
  async allScores(){
    const all = !this.db ? [...this.mem.scores.values()] : ((await this._req('scores','readonly',s=>s.getAll()))||[]);
    for(const sc of all){ if(sc.bytes){ await this.set('pdf:'+sc.id, sc.bytes); sc.size=sc.bytes.byteLength; delete sc.bytes; await this.putScore(sc); } }
    return all;
  },
  async putScore(o){ const {_bytes, bytes, ...meta}=o; this.mem.scores.set(o.id,o); return this._req('scores','readwrite',s=>s.put(meta)); },
  async delScore(id){ this.mem.scores.delete(id); return this._req('scores','readwrite',s=>s.delete(id)); },
  async get(k){ if(!this.db) return this.mem.kv.get(k); return this._req('kv','readonly',s=>s.get(k)); },
  async set(k,v){ this.mem.kv.set(k,v); return this._req('kv','readwrite',s=>s.put(v,k)); },
  async del(k){ this.mem.kv.delete(k); return this._req('kv','readwrite',s=>s.delete(k)); },
};
const uid = ()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}
