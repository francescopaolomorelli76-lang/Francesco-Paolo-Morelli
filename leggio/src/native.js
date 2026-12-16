// ================= Ponte con l'app nativa Mozart per iPad/iPhone =================
// Nell'app (WKWebView) esiste window.webkit.messageHandlers.mozart: condivisione nativa (AirDrop, WhatsApp, File),
// lettura del testo stampato con Vision di Apple, file aperti da File/AirDrop ("Apri con Mozart").
(function(){
  // Android (WebView): ponte MozartAndroid definito da MainActivity.kt. Nessuna proprietà "app": quella è solo di iOS.
  if(window.MozartAndroid){
    const A=window.MozartAndroid;
    const b64a = async blob => { const u8=new Uint8Array(await blob.arrayBuffer()); let s=''; for(let i=0;i<u8.length;i+=32768) s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768)); return btoa(s); };
    window.MozartNative = {
      android:true,
      async shareBlob(blob,name){
        const id=Math.random().toString(36).slice(2), CH=3<<20;
        A.fileBegin(id,name);
        for(let o=0;o<blob.size;o+=CH){ if(!A.fileChunk(id,await b64a(blob.slice(o,o+CH)))) throw new Error('scrittura non riuscita'); }
        A.fileShare(id,blob.type||'application/octet-stream'); return true;
      },
      keepAwake(on){ A.keepAwake(!!on); return Promise.resolve(true); },
      async mail(to,subject,body){ A.mail(to,subject,body); return 'mailto'; },
    };
    window.shareFile = async (blob,name)=>{ try{ await MozartNative.shareBlob(blob,name); return true; }catch(e){ toast('Condivisione non riuscita'); return false; } };
    window.offerDownload = (blob,name)=>{ MozartNative.shareBlob(blob,name).catch(()=>toast('Salvataggio non riuscito')); };
    // Avviso di aggiornamento (Google Play): compare solo se Play dice che c'è una versione nuova; "Più tardi" lo chiude.
    if(A.updateAvailable){
      let shown=false, dismissed=false;
      const chk=()=>{ if(shown||dismissed) return; let ok=false; try{ ok=A.updateAvailable(); }catch(e){} if(!ok) return; shown=true;
        const d=document.createElement('div'); d.id='updBanner';
        d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top,0px));z-index:9999;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 20px);padding:10px 14px;border-radius:16px;background:rgba(14,12,9,.96);border:1px solid #d6a84e;box-shadow:0 8px 24px rgba(0,0,0,.55);color:#f3e6c4;font:600 14px system-ui,sans-serif';
        d.innerHTML='<span>È disponibile un aggiornamento di Mozart</span><button type="button" id="updGo" style="border:0;border-radius:12px;padding:9px 16px;font:700 14px system-ui,sans-serif;background:linear-gradient(#f0c866,#c9962e);color:#1a1408">Aggiorna</button><button type="button" id="updLater" style="border:1px solid #6b5522;border-radius:12px;padding:9px 14px;font:600 14px system-ui,sans-serif;background:transparent;color:#d6a84e">Più tardi</button>';
        document.body.appendChild(d);
        d.querySelector('#updGo').onclick=()=>{ try{ A.startUpdate(); }catch(e){} d.remove(); shown=false; };
        d.querySelector('#updLater').onclick=()=>{ dismissed=true; d.remove(); }; };
      [3500,9000,20000].forEach(t=>setTimeout(chk,t));
    }
    document.documentElement.classList.add('in-app'); document.documentElement.classList.add('android');
    return;
  }
  const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.mozart;
  if(!h) return;
  const call = msg => h.postMessage(msg);
  const b64 = async blob => { const u8=new Uint8Array(await blob.arrayBuffer()); let s=''; for(let i=0;i<u8.length;i+=32768) s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768)); return btoa(s); };
  window.MozartNative = {
    app:true,
    // invia un file al foglio di condivisione di iOS, a pezzi per i PDF grandi
    async shareBlob(blob,name){
      const id=Math.random().toString(36).slice(2), CH=3<<20;
      await call({cmd:'fileBegin',id,name});
      for(let o=0;o<blob.size;o+=CH) await call({cmd:'fileChunk',id,data:await b64(blob.slice(o,o+CH))});
      return call({cmd:'fileShare',id});
    },
    async ocr(dataUrl){ return call({cmd:'ocr',image:dataUrl}); },
    // scanner di documenti di iPhone/iPad (VisionKit): restituisce le pagine come immagini JPEG
    async scanDocs(){ return call({cmd:'scanDocs'}); },
    // scarica un file dal web senza i blocchi del browser: {name,mime,data(base64)}
    async download(url){ return call({cmd:'download',url}); },
    keepAwake(on){ return call({cmd:'keepAwake',on:!!on}); },
    mail(to,subject,body){ return call({cmd:"mail",to,subject,body}); },
    // file arrivati da fuori: l'app li serve su mozart://localhost/__inbox/...
    async receive(list){
      for(const f of list){
        try{
          busy(`Apro “${f.name}”…`);
          const blob=await (await fetch(f.url)).blob(); const file=new File([blob],f.name,{type:blob.type});
          busy();
          if(/\.pdf$/i.test(f.name)){ const sc=await addScore(await file.arrayBuffer(),{title:f.name.replace(/\.pdf$/i,'').replace(/_+/g,' '),file:f.name,fromFile:true}); renderLibrary(); await openScore(sc.id); toast('Spartito importato'); }
          else if(/\.(png|jpe?g|heic|heif|tiff?)$/i.test(f.name)){ Scan.start([file], ST.cur?'insert':'new'); }
          else await FS4.run([file]);
        }catch(e){ busy(); toast('Non riesco ad aprire '+f.name); }
      }
    },
  };
  // nell'app: condivisione e salvataggi passano dal foglio nativo
  window.shareFile = async (blob,name)=>{ try{ await MozartNative.shareBlob(blob,name); return true; }catch(e){ toast('Condivisione non riuscita'); return false; } };
  window.offerDownload = (blob,name)=>{ MozartNative.shareBlob(blob,name).catch(()=>toast('Salvataggio non riuscito')); };
  document.documentElement.classList.add('in-app');
})();
