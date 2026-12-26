const path='/dbd-hub',url='/api/ubd/dbd-hub/download';
function element(tag,text,cls){const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;}
const mb=n=>(n/1024/1024).toLocaleString('cs-CZ',{maximumFractionDigits:1})+' MB';
function panel(){return element('section','','dbd-panel');}
function card(root,title){const body=panel();body.append(element('h2',title));root.append(body);return body;}
export async function open(root,api){
 root.replaceChildren(element('p','Načítám…'));
 try{
  const s=await api(path+'/status');if(!root.isConnected)return;
  root.replaceChildren();
  const header=element('header','','dbd-title');const h=element('div');
  h.append(element('p','MENU / DBD HUB','dbd-eyebrow'),element('h1','DBD Hub'),element('p','Testovací launcher • Windows'));header.append(h);root.append(header);
  if(!s.access){card(root,'Přístup nemáš').append(element('p','Tato funkce zatím není zpřístupněna.'));return;}
  const body=card(root,s.ready?'Stáhnout DBD Hub':'DBD Hub se připravuje');
  body.append(element('p',s.ready?'Verze '+s.version+' TEST • '+mb(s.size)+' • Windows 10 / 11':'Launcher ještě není nahraný. Zkus to později.'));
  if(s.ready){
   const download=element('a','↓ Stáhnout TEST launcher','dbd-hub-download');download.href=url;download.setAttribute('download','');body.append(download);
   const detail=element('p','SHA-256: '+s.sha256,'dbd-foot');detail.style.overflowWrap='anywhere';body.append(detail);
  }
  body.append(element('p','Neoficiální bezplatný fanouškovský launcher. Nemění herní soubory ani anti-cheat.','dbd-foot'));
 }catch{if(root.isConnected){root.replaceChildren(element('p','DBD Hub je dočasně nedostupný.'));}}
}
export async function admin(root,api){
 root.replaceChildren(element('p','Načítám správu DBD Hubu…'));
 async function refresh(){
  try{
   const s=await api(path+'/admin');if(!root.isConnected)return;
   root.replaceChildren();const body=card(root,'Přístup k DBD Hubu');
   body.append(element('p',s.ready?'Soubor připraven: '+s.version+' TEST • '+mb(s.size):'Soubor zatím není nahraný.'));
   const label=element('label','','dbd-hub-toggle'),toggle=element('input');toggle.type='checkbox';toggle.checked=Boolean(s.open);label.append(toggle,element('span','Zpřístupnit všem ověřeným členům UBD'));body.append(label);
   const hint=element('p',s.open?'Ověření členové mohou launcher vidět a stáhnout.':'Soukromý TEST: launcher můžeš vidět a stáhnout pouze ty.');body.append(hint);
   const reply=element('p','','dbd-foot');reply.setAttribute('aria-live','polite');body.append(reply);
   const link=element('a','Otevřít DBD Hub','dbd-hub-download');link.href='#dbd-hub';body.append(link);
   toggle.onchange=async()=>{toggle.disabled=true;const wanted=toggle.checked;try{
    const result=await api(path+'/admin',{method:'POST',body:JSON.stringify({open:wanted})});
    if(result.open!==wanted)throw Error('Změna nebyla potvrzena.');
    await refresh();
   }catch{toggle.checked=!wanted;toggle.disabled=false;reply.textContent='Změna se neuložila. Zkus to znovu.';}};
  }catch{if(root.isConnected)root.replaceChildren(element('p','Správa DBD Hubu je dočasně nedostupná.'));}
 }
 await refresh();
}
