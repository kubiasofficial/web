// Shared by the build and offline tests. The roster comes from the signed-in directory.
const DailyDraw=(()=>{
 const titles=[
  ['Vrchní podezřelý','Alibi se zatím prověřuje.'],
  ['Ředitel chaosu','Podle zápisu šlo všechno podle plánu.'],
  ['Ministr výmluv','Na dnešní jednání se předem omlouvá.'],
  ['Hlavní svědek','Nic neviděl, ale má k tomu pár poznámek.'],
  ['Noční služba','Přebírá směnu po větě „Já už fakt jdu.“'],
  ['Správce tajemství','Každému to řekl zvlášť.'],
  ['Čestný pacient','V čekárně má vlastní hrnek.'],
  ['Vedoucí porady','První bod programu je najít ostatní.'],
  ['Znalec místních poměrů','Pamatuje, proč se ten kanál tak jmenuje.'],
  ['Mluvčí většiny','Dvě reakce palcem považuje za mandát.'],

  ['Zvukař večera','Do hovoru právě přidal celý byt.'],
  ['Inspektor ticha','Po třech minutách zjistil, že je ztlumený.'],
  ['Hlas ze záhrobí','Má sluchátka na stole a mluví z kuchyně.'],
  ['Polní reportér','Vítr slyšíme výborně.'],
  ['Mistr střihu','Připojil se přesně na poslední slovo.'],
  ['Rozhlas po drátě','Máme hlášení z druhé strany sluchátek.'],
  ['Šéf dabingu','Čte zprávy ostatních i s intonací.'],
  ['Hudební dramaturg','Pustil jednu písničku. Teď jsme v roce 2006.'],
  ['Technik ozvěny','Poslední slovo má dvakrát.'],
  ['Host ve studiu','Dnes poprvé bez zvuku klávesnice.'],

  ['Časoměřič','Jeho pět minut se měří na díly seriálu.'],
  ['Správce docházky','Přišel zjistit, kdo ještě nepřišel.'],
  ['Mistr loučení','Už potřetí přeje všem dobrou noc.'],
  ['Ranní ptáče','V šest už má za sebou celý večer.'],
  ['Poslední na lince','Zhasíná, až když odejde i bot.'],
  ['Plánovač víkendu','V neděli večer má konečně volný termín.'],
  ['Noční dispečer','Ve dvě ráno ještě svolává druhou směnu.'],
  ['Předseda odkladů','Včerejší dnešek se přesouvá na zítra.'],
  ['Lovec volných termínů','Našel úterý. Rok zatím neupřesnil.'],
  ['Strážce večerky','Po desáté už jen šeptá do mikrofonu.'],

  ['Dvorní fotograf','Ze šesti lidí má na snímku oči otevřené kůň.'],
  ['Kronikář','Má důkaz i o tom, co se prý nikdy nestalo.'],
  ['Kurátor galerie','Ze 46 stejných fotek vybral tu třetí.'],
  ['Sběratel důkazů','Složka „Kdyby něco“ už má podsložky.'],
  ['Pamětník','Začíná větou „To tu ještě nebyla vlákna.“'],
  ['Správce archivu','Přesně ví, ve kterém starém počítači to je.'],
  ['Kameraman','Má záznam celé události kromě té události.'],
  ['Historik výpravy','Zná datum, místo i to, kdo zapomněl klíče.'],
  ['Hledač souvislostí','Odpověď našel ve zprávě z loňského dubna.'],
  ['Restaurátor vzpomínek','Vrátil do oběhu hlášku, která měla klid.'],

  ['Vedoucí expedice','První zastávka je zpátky pro ostatní.'],
  ['Navigátor','Zkratka má jen dvě zastávky navíc.'],
  ['Místní průvodce','Tudy jsme ještě nezabloudili.'],
  ['Zkušební jezdec','Most už pod druhým koněm nevydržel.'],
  ['Správce vozového parku','Vůz se našel. Kola jsou na cestě.'],
  ['Výpravčí','Vlak odjel včas. My taky, jen jinam.'],
  ['Velitel výpravy','Všichni vědí, kde se sejdeme. Každý jinde.'],
  ['Čtenář map','Po otočení mapy se začalo dařit.'],
  ['Hlídka na obzoru','Někdo se blíží. Jsme to zase my.'],
  ['Zásobovač','Na výlet nalehko bere druhý vůz.'],

  ['Šéfkuchař','Dnes podává to, co stihne mezi dvěma hovory.'],
  ['Barista','Kávu si dává hlavně kvůli té procházce.'],
  ['Nákupčí','Šel pro mléko. Máme novou myš.'],
  ['Správce lednice','Za poslední hodinu provedl šest kontrol.'],
  ['Degustátor','Na otázku „Dáš si?“ už má v ruce vidličku.'],
  ['Mistr příloh','K jedné větě poslal sedm obrázků.'],
  ['Kurýr','Zrovna když to začalo, zazvonila pizza.'],
  ['Vedoucí občerstvení','Otevření chipsů předem hlásí do hovoru.'],
  ['Someliér','Podle zvuku pozná, kdo otevřel plechovku.'],
  ['Dozor nad troubou','Časovač už slyšeli všichni kromě kuchaře.'],

  ['Tiskový mluvčí','K věci se vyjádří, až zjistí, o co jde.'],
  ['Vedoucí jednání','Navrhl kompromis. Nikdo nedostal, co chtěl.'],
  ['Právní poradce','Doporučuje smazat poslední tři věty.'],
  ['Zapisovatel','Z porady zbyla jen kresba na účtence.'],
  ['Rozhodčí','Po zhlédnutí záznamu se směje taky.'],
  ['Správce rozpočtu','Na všechno je dost, když se nic nekoupí.'],
  ['Místopředseda','Předsedu zatím nikdo neviděl.'],
  ['Pověřenec pro klid','Jeho „hlavně v klidu“ už známe.'],
  ['Šéf protokolu','Nejdřív se omlouvá, potom řekne nápad.'],
  ['Kontrolor kvality','Zkusil to ještě jednou. Rozbilo se to stejně.'],

  ['Správce hesel','Nápověda zní „Vždyť to víš.“'],
  ['Síťový technik','Na cestě k routeru se to samo spravilo.'],
  ['Odborník na restart','Nechal to přes noc rozmyslet.'],
  ['Výzkumný pracovník','Zajímalo ho, co se stane. Teď už to víme.'],
  ['Lovec chyb','Při sdílení obrazovky všechno funguje.'],
  ['Správce oken','Hudba hraje z jedné z těch 38 záložek.'],
  ['Specialista na zálohy','Kopie je bezpečně vedle originálu.'],
  ['Vedoucí podpory','Vyřešeno během vysvětlování problému.'],
  ['Průkopník','Našel tlačítko, které nikdo nemačkal.'],
  ['Pán kabelů','Jeden z nich se nesmí vytáhnout.'],

  ['Autor poznámek','V telefonu má od března napsáno „zeptat se“.'],
  ['Překladatel','Rozumí i zprávám poslaným z kapsy.'],
  ['Korektor','Opravil překlep. V opravě je další.'],
  ['Redaktor','Krátkou verzi pošle ve třech částech.'],
  ['Mistr zkratek','Na tři odstavce odpověděl „jj“.'],
  ['Zakladatel vlákna','Původní otázka zůstala v jiném kanálu.'],
  ['Dopisovatel','Píše už deset minut. Přišel otazník.'],
  ['Vydavatel','Odesláno dřív, než to šlo domyslet.'],
  ['Autor titulků','Umí shrnout celý večer jednou větou.'],
  ['Příležitostný básník','Rým vznikl automatickou opravou.'],

  ['Režisér','Nejlepší scéna se stala cestou na místo.'],
  ['Producent','Na dnešní program máme židli a dva lidi.'],
  ['Kaskadér','Před pokusem si sundal sluchátka.'],
  ['Scénárista','Tenhle zvrat neměl ani v poznámkách.'],
  ['Maskér','Po změně profilovky se představil znovu.'],
  ['Dramaturg večera','Z krátkého pozdravu udělal tři hodiny.'],
  ['Mistr rekvizit','Na každou příležitost má po ruce lžíci.'],
  ['Hostitel','Než se ostatní usadili, změnil místnost.'],
  ['Uváděč','Doprovází nově příchozí rovnou do děje.'],
  ['Hlas vypravěče','V tu chvíli ještě nikdo netušil, že je pondělí.']
 ];
 const calendar=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',year:'numeric',month:'numeric',day:'numeric'});
 function dayNumber(time){
  const {year,month,day}=Object.fromEntries(calendar.formatToParts(time).map(p=>[p.type,+p.value]));
  return Date.UTC(year,month-1,day)/86400000;
 }
 // Use stable keys, never nicknames, the viewer's locale, or the order of API responses.
 function shuffle(values,seed){
  let state=seed>>>0;
  for(let i=values.length-1;i>0;i--){
   state^=state<<13;state^=state>>>17;state^=state<<5;
   const j=Math.floor((state>>>0)/4294967296*(i+1));
   [values[i],values[j]]=[values[j],values[i]];
  }
  return values;
 }
 const deck=shuffle([...titles.keys()],0xad21e19);
 function pick(directory,time){
  const roster=shuffle(Object.keys(directory||{}).filter(key=>directory[key]?.player).sort(),0x75bd201);
  if(!roster.length)return null;
  const day=dayNumber(time);
  const key=roster[day%roster.length];
  // Four blocks of 25, each shuffled afresh. Even across cycles the minimum gap is 76 days.
  const slot=day%deck.length,offset=slot-slot%25;
  const block=shuffle(deck.slice(offset,offset+25),0x51bf718^Math.floor(day/25));
  const [title,line]=titles[block[slot%25]];
  return {day,key,title,line,roster};
 }
 const played=new Set();
 function firstPlay(user,day){
  const key='ubd.dailyDraw.'+user,stamp=String(day);
  if(played.has(key+':'+stamp))return false;
  played.add(key+':'+stamp);
  try{
   if(localStorage.getItem(key)===stamp)return false;
   localStorage.setItem(key,stamp);
  }catch{/* In a storage-restricted browser remember this visit in memory. */}
  return true;
 }
 function show(card,account){
  if(!card||!account?.user||account.restricted||document.hidden)return;
  const result=pick(account.directory,Date.now());
  if(!result)return;
  const {key,title,line,day,roster}=result;
  if(card.dataset.day===String(day))return;
  card.dataset.day=String(day);
  card.classList.remove('draw-playing');
  const winner=account.directory[key];
  const portrait=k=>mediaURL('icon-'+k+'.png',160);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  card.innerHTML='<header>'+svg('<g transform="rotate(-15 12 12)"><path d="M3 5h18a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z"/><path d="m12 7.6 1.4 2.8 3.1.5-2.2 2.2.5 3.1-2.8-1.5-2.8 1.5.5-3.1-2.2-2.2 3.1-.5Z" fill="currentColor" stroke="none"/></g>')+
   '<h2 id="draw-heading">Denní los Ústavu</h2><button class="draw-replay" type="button" title="Přehrát losování znovu" aria-label="Přehrát losování znovu">'+svg('<path d="M3.3 10a9 9 0 1 1 1.2 7M3 4v6h6"/>')+'</button></header>'+
   '<div class="draw-line"><div class="draw-holo" aria-hidden="true"><div class="draw-viewport"><div class="draw-track"></div></div></div>'+
   '<div class="draw-copy"><div class="draw-wait">Losujeme…</div><div class="draw-result" aria-live="polite"><strong></strong><b></b><p></p></div></div></div>'+
   '<p class="ubd-card-note">'+svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')+'Další losování o půlnoci</p>';
  const find=s=>card.querySelector(s),track=find('.draw-track'),replay=find('.draw-replay');
  const name=find('.draw-result strong'),copy=find('.draw-result'),viewport=find('.draw-viewport');
  name.textContent=winner.player;
  find('.draw-result b').textContent=title;
  find('.draw-result p').textContent=line;
  const stillHere=()=>track.isConnected&&card.contains(track);
  let avatar=portrait(key);
  function frame(src){
   const img=new Image();
   img.alt='';img.referrerPolicy='no-referrer';img.src=src;
   return img;
  }
  const finish=()=>track.replaceChildren(frame(avatar));
  async function play(){
   if(motion.matches||!track.animate||replay.disabled)return;
   replay.disabled=true;
   card.classList.add('draw-playing');
   const reel=Array.from({length:18},(_,i)=>frame(portrait(roster[i%roster.length])));
   const final=frame(avatar);
   track.replaceChildren(...reel,final);
   const spin=track.animate([{transform:'translateY(0)'},{transform:'translateY(-1800%)'}],
    {duration:2450,easing:'cubic-bezier(.18,.48,.21,1)',fill:'forwards'});
   const stop=()=>spin.cancel();
   motion.addEventListener('change',stop,{once:true});
   try{await spin.finished;}catch{/* A detached card or reduced motion ends the spin. */}
   finally{
    motion.removeEventListener('change',stop);
    spin.cancel();
    if(stillHere()){
     finish();
     card.classList.remove('draw-playing');
     replay.disabled=false;
    }
   }
   if(!stillHere()||motion.matches)return;
   viewport.animate([{transform:'scale(.94)',boxShadow:'0 0 27px #dfb4ff'},{transform:'scale(1.05)',offset:.42},{transform:'scale(1)'}],{duration:470});
   copy.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'ease-out'});
  }
  replay.onclick=play;
  finish();
  // The existing login greeting covers Home until it has finished.
  const start=()=>{
   if(stillHere()&&!document.hidden&&!card.closest('[hidden]')&&firstPlay(account.user.id,day))play();
  };
  const greeting=document.getElementById('club-login-return');
  if(greeting){
   const observer=new MutationObserver(()=>{
    if(greeting.isConnected)return;
    observer.disconnect();start();
   });
   observer.observe(greeting.parentElement,{childList:true});
  }else start();
  // Keep the directory name and portrait if Discord is slow or unavailable.
  api('/players/'+encodeURIComponent(key)).then(async data=>{
   if(!stillHere()||data?.character!==key||!data.synced)return;
   if(typeof data.name==='string'&&data.name.trim())name.textContent=data.name;
   if(!data.avatar?.startsWith('https://cdn.discordapp.com/'))return;
   const img=frame(data.avatar);
   await img.decode();
   if(!stillHere())return;
   avatar=data.avatar;
   track.lastElementChild.replaceWith(img);
  }).catch(()=>{});
 }
 return {show,pick};
})();
