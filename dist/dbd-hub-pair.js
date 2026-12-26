(()=>{'use strict';
const status=document.getElementById('pair-status'),content=document.getElementById('pair-content');
const REQUEST=new URL(location.href).searchParams.get('request'),KEY='dbdHubPairReturnV1';
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/.test(s);
function text(tag,s,cls){const node=document.createElement(tag);node.textContent=s;if(cls)node.className=cls;return node;}
function clearReturn(){try{sessionStorage.removeItem(KEY)}catch{}}
function button(label,fn,secondary=false){const b=text('button',label,secondary?'secondary':'');b.type='button';b.onclick=fn;return b;}
function back(label='Zrušit a vrátit se do Klubovny'){const a=text('a',label,'action secondary');a.href='/';a.onclick=clearReturn;return a;}
async function request(path,options={}){
 const r=await fetch('/api/ubd'+path,{credentials:'same-origin',cache:'no-store',...options});
 const body=await r.json();if(!r.ok){const e=new Error(body.error||'Požadavek se nepodařil.');e.status=r.status;throw e;}return body;
}
async function load(){
 if(!valid(REQUEST)){status.textContent='Tento odkaz není platný. Otevři nový přímo z DBD Hubu.';content.replaceChildren(back());return;}
 try{
  const session=await request('/auth/session');
  if(!session.authenticated){status.textContent='Nejdřív se přihlas ke svému Discord účtu v Klubovně.';
   const link=text('a','Přihlásit se přes Discord','action');link.href='/api/ubd/auth/login';
   link.onclick=e=>{try{sessionStorage.setItem(KEY,JSON.stringify({id:REQUEST,expires:Date.now()+5*60*1000}));}catch{e.preventDefault();status.textContent='Pro pokračování povol uložení relace v tomto prohlížeči.';}};
   content.replaceChildren(link,back());return;}
  if(session.restricted){clearReturn();status.textContent='K DBD Hubu nemáš přístup.';content.replaceChildren(back());return;}
  const pair=await request('/dbd-hub/pair/inspect?requestId='+encodeURIComponent(REQUEST));
  clearReturn();
  if(!/^\d{6}$/.test(pair.code)||!Number.isFinite(pair.expiresIn)||pair.expiresIn<=0||!pair.profile?.id)throw Error('Neplatná žádost.');
  status.textContent='Zkontroluj, že následující kód souhlasí s kódem zobrazeným v DBD Hubu na tvém počítači.';
  const shown=text('div',pair.code.slice(0,3)+' '+pair.code.slice(3),'pair-code');shown.setAttribute('aria-label','Kód '+pair.code);
  const identity=text('div','','pair-user'),avatar=document.createElement('img');avatar.alt='';avatar.referrerPolicy='no-referrer';
  try{const u=new URL(pair.profile.avatarUrl);if(u.origin==='https://cdn.discordapp.com')avatar.src=u.href}catch{}
  const details=text('div','');details.append(text('strong',pair.profile.displayName),text('small','@'+pair.profile.username));identity.append(avatar,details);
  const deadline=Date.now()+pair.expiresIn*1000,countdown=text('p','');
  let done=false;
  const approve=button('Kód souhlasí • Přihlásit DBD Hub',async()=>{
   if(done||Date.now()>=deadline)return;
   approve.disabled=true;status.textContent='Schvaluji…';
   try{const result=await request('/dbd-hub/pair/approve',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf},body:JSON.stringify({requestId:REQUEST,code:pair.code})});
    if(result.status!=='approved')throw Error('Žádost nebyla potvrzena.');
    done=true;clearInterval(timer);clearReturn();status.textContent='Přihlášení schváleno! Můžeš zavřít toto okno a vrátit se do DBD Hubu.';
    content.replaceChildren(identity,back('Zpět do Klubovny'));
   }catch(e){if(e.status===403||e.status===409||e.status===410){done=true;clearInterval(timer);status.textContent=e.message;content.replaceChildren(back());}else{status.textContent=e.message;approve.disabled=false;}}
  });
  const tick=()=>{const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));countdown.textContent='Platnost žádosti: '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(!left&&!done){done=true;approve.disabled=true;status.textContent='Žádost vypršela. Otevři nový kód z launcheru.';clearInterval(timer);}};
  const timer=setInterval(tick,1000);tick();
  content.replaceChildren(shown,identity,countdown,text('p','Schválením umožníš launcheru načíst tvé Discord jméno, avatar a Hub profil. Pokud žádost nepoznáváš, neschvaluj ji.','warning'),approve,back());
 }catch(e){clearReturn();status.textContent=e.status===403?'K DBD Hubu nemáš přístup.':e.message||'Žádost se nepodařila načíst.';content.replaceChildren(back());}
}
load();
})();
