// UBD clubhouse UI. The session, archive endpoints and ownership checks stay authoritative.
const Clubhouse=(()=>{
 // The layout is always visible. Only fetch data when the Worker supports /club.
 const discordWidgets=false;
 const discordPhotos=true;
 const logo=mediaURL('ubd-logo.png',320);
 let menuButton,menu,bell,homeUser='',generation=0,timer=0,ringKey='',ringIndex=0,turn=0,changing=false;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=()=>motion.matches;
 let badge=null,badgeVersion=0;
 async function syncBadge(){
  const version=++badgeVersion;
  badge?.dispose();badge=null;
  const target=portal.querySelector('.ubd-home-emblem');
  if(!target||portal.hidden||!identity||document.hidden||reduced())return;
  const img=target.querySelector('img');
  try{
   const [scene]=await Promise.all([import('./'+document.querySelector('#selection').dataset.hologramModule),img.decode()]);
   if(version===badgeVersion&&target.isConnected)badge=scene.mountBadge(target,img);
  }catch{/* Leave the existing static badge in place. */}
 }
 const icons={home:'<path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/>',redm:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6Z"/>',ranks:'<path d="M3 21V11h6v10M9 21V5h6v16M15 21V9h6v12"/>',headphones:'<path d="M4 14V11a8 8 0 0 1 16 0v3M4 12H2v8h5v-8Zm16 0h2v8h-5v-8Z"/>',mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',camera:'<path d="M3 7h4l2-3h6l2 3h4v14H3Z"/><circle cx="12" cy="13" r="4"/>'};
 const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
 const projector=()=>'<div class="ubd-projector" aria-hidden="true"><i></i><span></span></div>';
 function image(url,name,cls=''){const e=new Image();e.className=cls;e.alt=name;e.referrerPolicy='no-referrer';e.loading='lazy';e.src=url;e.onerror=()=>{e.hidden=true;};return e;}
 function closeMenu(focus=false){if(!menu)return;menu.hidden=true;menuButton.setAttribute('aria-expanded','false');if(focus)menuButton.focus();}
 function openMenu(){UserChrome.closeMenu();menu.hidden=false;menuButton.setAttribute('aria-expanded','true');menu.querySelector('[aria-current="page"]')?.focus();if(!menu.contains(document.activeElement))menu.querySelector('a').focus();}
 async function choose(event){const link=event.target.closest('a');if(!link||changing||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0)return;
  event.preventDefault();changing=true;link.classList.add('ubd-selected');
  if(!reduced()){await new Promise(r=>setTimeout(r,110));menu.classList.add('ubd-fold');await new Promise(r=>setTimeout(r,170));}
  const hash=link.getAttribute('href');closeMenu();menu.classList.remove('ubd-fold');link.classList.remove('ubd-selected');changing=false;
  if(!identity||identity.restricted)return;
  if(location.hash===hash||hash==='#'&&!location.hash)route();else location.hash=hash;
 }
 function init(){
  SeasonAtmosphere.disableSnow();
  new MutationObserver(syncBadge).observe(portal,{childList:true,attributeFilter:['hidden']});
  motion.addEventListener('change',syncBadge);
  document.addEventListener('visibilitychange',syncBadge);
  if(discordPhotos||discordWidgets)document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
    clearTimeout(timer);generation++;
    stopGallery();
    return;
   }
   if(identity?.user.id===homeUser&&!portal.hidden&&portal.querySelector('.ubd-home-cards'))loadHome();
  });
  const header=document.querySelector('.masthead');menuButton=document.createElement('button');menuButton.type='button';menuButton.className='ubd-menu-button';menuButton.innerHTML='<span aria-hidden="true">☰</span> Menu';menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-controls','ubd-navigation');menuButton.hidden=true;
  menu=document.createElement('nav');menu.id='ubd-navigation';menu.className='ubd-menu';menu.hidden=true;menu.setAttribute('aria-label','Hlavní navigace');
  menu.innerHTML=[['#','home','Domů'],['#redm','redm','RedM'],['#zebricky','ranks','Žebříčky']].map(([href,name,label])=>'<a href="'+href+'">'+icon(name)+'<span>'+label+'</span>'+(name==='ranks'?'<small>Připravujeme</small>':'')+'</a>').join('');
  header.append(menuButton,menu);menuButton.onclick=()=>menu.hidden?openMenu():closeMenu(true);menu.addEventListener('click',choose);
  bell=document.createElement('button');bell.className='ubd-bell';bell.type='button';bell.hidden=true;bell.setAttribute('aria-label','Nastavení Discord upozornění');bell.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5ZM10 21h4"/></svg>';bell.onclick=()=>document.querySelector('.notification-settings').click();header.insertBefore(bell,header.querySelector('.user-chrome'));
  menu.addEventListener('keydown',event=>{const links=[...menu.querySelectorAll('a')],at=links.indexOf(document.activeElement);let next;if(event.key==='ArrowDown')next=(at+1)%links.length;if(event.key==='ArrowUp')next=(at+links.length-1)%links.length;if(event.key==='Home')next=0;if(event.key==='End')next=links.length-1;if(next!==undefined){event.preventDefault();links[next].focus();}});
  menuButton.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();openMenu();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();closeMenu(true);}},true);
  document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!menuButton.contains(e.target))closeMenu();});
  header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))closeMenu();});
  window.addEventListener('hashchange',()=>{closeMenu();syncNavigation();});
 }
 function syncNavigation(){for(const link of menu.querySelectorAll('a')){const active=link.hash==='#redm'?location.hash==='#redm'||!!currentKey():link.hash==='#zebricky'?location.hash==='#zebricky':!location.hash||location.hash==='#';if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}}
 function account(){
  document.body.classList.toggle('ubd-app',!!identity&&!identity.restricted);menuButton.hidden=!identity||!!identity.restricted;bell.hidden=menuButton.hidden;closeMenu();
  if(!identity||identity.restricted){purge();return;}
  const brand=document.querySelector('.masthead .brand');brand.innerHTML='<img src="'+logo+'" alt="" width="42" height="42"><span>ÚSTAV BEZ DOZORU</span>';brand.setAttribute('aria-label','Ústav bez dozoru — Domů');
  welcome.hidden=true;rail.hidden=true;homeUser=identity.user.id;syncNavigation();home(false);
  clearTimeout(timer);if(discordPhotos||discordWidgets)timer=setTimeout(()=>{if(identity?.user.id===homeUser&&!document.hidden&&(!location.hash||location.hash==='#'))loadHome();},0);
 }
 function discordPanels(){
  return `<div class="ubd-home-cards">
   <section class="ubd-card" aria-labelledby="voice-heading">
    <header>${icon('headphones')}<h2 id="voice-heading">Kdo je v hovoru</h2></header>
    <div class="ubd-voices" aria-live="polite"><p class="ubd-empty">${discordWidgets?'Načítám hlasovky…':'Hlasové kanály zatím nejsou propojené s klubovnou.'}</p></div>
   </section>
   <section class="ubd-card" aria-labelledby="master-heading">
    <header>${icon('mail')}<h2 id="master-heading">Největší Text Master</h2></header>
    <div class="ubd-master" aria-live="polite"><p class="ubd-empty">${discordWidgets?'Načítám přehled…':'Počítání zpráv zatím nezačalo.'}</p></div>
    <p class="ubd-card-note"></p>
   </section>
  </div>
  <section class="ubd-photos" aria-labelledby="photos-heading">
   <header><h2 id="photos-heading">Poslední fotografie</h2></header>
   <p>Z našeho Discordu · od nejnovějších</p>
   <div class="ubd-photo-grid" aria-live="polite" aria-busy="${discordPhotos}"><p class="ubd-empty">${discordPhotos?'Načítám fotografie…':'Fotografie se tu objeví po propojení s Discordem.'}</p></div>
  </section>
  <nav class="ubd-home-footer" aria-label="Další části klubovny">
   <a href="#redm">${icon('redm')} RedM archiv <span>→ Postavy a lore</span></a>
   <a href="#atelier">${icon('camera')} Fotografický ateliér ↗</a>
  </nav>`;
 }
 function home(load=true){
  portal.classList.add('ubd-home');
  portal.innerHTML='<section class="ubd-home-hero"><div><p class="ubd-eyebrow">TVOJE PARTA. TVOJE MÍSTO.</p><h1></h1><p class="ubd-intro">Dobré místo pro naši partu.</p></div><div class="ubd-home-emblem"><img src="'+logo+'" alt="Logo Ústavu bez dozoru" width="180" height="180">'+projector()+'</div></section>'+
   discordPanels();
  portal.querySelector('h1').textContent='Vítej zpátky, '+identity.user.name+'.';if(load&&(discordPhotos||discordWidgets))loadHome();
 }
 function empty(host,text){host.replaceChildren();const p=document.createElement('p');p.className='ubd-empty';p.textContent=text;host.append(p);}
 function renderMaster(host,data){
  const note=portal.querySelector('.ubd-card-note');
  note.textContent='Pouze vybraný kanál · bez botů';
  if(!data||data.state==='unavailable')return empty(host,'Přehled teď není dostupný.');
  if(!Number.isInteger(data.since))return empty(host,'Zatím sbíráme data.');
  const period=data.collecting?'Od '+new Date(data.since*1000).toLocaleString('cs-CZ',{dateStyle:'short',timeStyle:'short'}):'Za posledních 7 dní';
  if(!data.leader)return empty(host,data.collecting?'Zatím sbíráme data. '+period+' zatím žádná zpráva.':'Za posledních 7 dní tu nikdo nepsal.');
  const {leader}=data;
  const body=document.createElement('div'),name=document.createElement('strong'),count=document.createElement('b'),range=document.createElement('p');
  name.textContent=leader.name;
  count.textContent=new Intl.NumberFormat('cs-CZ').format(leader.count)+' '+({one:'zpráva',few:'zprávy'}[new Intl.PluralRules('cs-CZ').select(leader.count)]||'zpráv');
  range.textContent=period;body.append(name,count,range);
  if(data.collecting)note.textContent='Zatím sbíráme data · bez botů';
  host.replaceChildren(image(leader.avatar,'Profilovka: '+leader.name,'ubd-master-avatar'),body);
 }
 let pendingPhotos=null;
 function stopGallery(){
  pendingPhotos?.abort();
  pendingPhotos=null;
 }
 async function photoCard(photo,signal){
  const res=await fetch(photo.image,{credentials:'same-origin',mode:'same-origin',cache:'no-store',redirect:'error',signal});
  if(res.status===401||res.status===403)throw Object.assign(Error('Gallery access denied'),{status:res.status});
  if(!res.ok||!/^image\/(?:png|jpeg|webp|gif|avif)(?:;|$)/i.test(res.headers.get('Content-Type')||''))return null;
  const blob=await res.blob();
  if(!blob.size||blob.size>8*1024*1024)return null;
  const img=new Image(),src=URL.createObjectURL(blob);
  img.alt='Fotografie od '+photo.author;
  try{img.src=src;await img.decode();}finally{URL.revokeObjectURL(src);}
  const link=document.createElement('a'),time=document.createElement('time');
  link.href=photo.image;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label','Otevřít fotografii od '+photo.author);
  time.dateTime=photo.at;
  time.textContent=new Date(photo.at).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});
  link.append(img,time);
  return link;
 }
 async function loadGallery(current){
  const grid=portal.querySelector('.ubd-photo-grid');
  if(!grid)return;
  stopGallery();
  const controller=pendingPhotos=new AbortController();
  const active=()=>current()&&grid.isConnected&&!controller.signal.aborted;
  const failed='Fotky se nepodařilo načíst';
  const message=text=>{if(grid.children.length!==1||grid.firstElementChild?.textContent!==text)empty(grid,text);};
  try{
   const data=await api('/club/photos',{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])});
   if(!active())return;
   if(data.channel!=='1561681762906800159'||!Array.isArray(data.photos))throw Error('Invalid gallery');
   const photos=data.photos.slice(0,3);
   if(!photos.length){message('V tomto kanálu zatím nejsou žádné dostupné fotografie.');return;}
   if(photos.some(p=>typeof p?.image!=='string'||!/^\/api\/ubd\/club\/photos\/\d{17,20}\/\d{17,20}$/.test(p.image)))throw Error('Invalid image');
   // Reuse only cards still present in the newly authorized list for this account.
   const previous=new Map([...grid.querySelectorAll('a')].map(a=>[a.pathname,a]));
   for(const [path,link] of previous)if(!photos.some(p=>p.image===path))link.remove();
   if(!grid.childElementCount)message('Načítám fotografie…');
   const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(25000)]);
   const cards=await Promise.all(photos.map(async photo=>{
    const old=previous.get(photo.image);
    if(old)return old;
    try{return await photoCard(photo,signal);}
    catch(error){
     if(error.status===401||error.status===403)throw error;
     return null;
    }
   }));
   if(!active())return;
   const loaded=cards.filter(Boolean);
   if(!loaded.length){message(failed);return;}
   if(loaded.length!==grid.children.length||loaded.some((link,i)=>link!==grid.children[i]))grid.replaceChildren(...loaded);
  }catch(error){
   if(!active())return;
   message(error.status===401||error.status===403?'K fotografiím v tomto Discord kanálu nemáš přístup.':failed);
   controller.abort();
  }finally{
   if(pendingPhotos===controller){
    pendingPhotos=null;
    if(grid.getAttribute('aria-busy')==='true')grid.setAttribute('aria-busy','false');
   }
  }
 }
 async function loadHome(){
  if(!discordPhotos&&!discordWidgets)return;
  clearTimeout(timer);const version=++generation,user=identity?.user.id;
  const current=()=>version===generation&&identity?.user.id===user&&!document.hidden;
  await Promise.allSettled([
   discordWidgets&&api('/club/summary').then(data=>{if(!current())return;const voices=portal.querySelector('.ubd-voices'),master=portal.querySelector('.ubd-master');if(!voices||!master)return;
    voices.replaceChildren();if(data.voice?.state==='live'&&data.voice.channels?.length){for(const c of data.voice.channels){const row=document.createElement('div');row.className='ubd-voice-row';const name=document.createElement('strong');name.textContent=c.name;row.append(name);const users=document.createElement('div');users.className='ubd-voice-members';for(const member of c.members){const item=document.createElement('span');item.append(image(member.avatar,'', 'ubd-avatar'),document.createTextNode(member.name));users.append(item);}row.append(users);voices.append(row);}}
    else if(data.voice?.state==='empty'&&data.voice.last){const p=document.createElement('p');p.textContent='Teď je tu ticho. Poslední známý hovor: '+data.voice.last.name+' · '+new Date(data.voice.last.at*1000).toLocaleString('cs-CZ');voices.append(p);}
    else empty(voices,data.voice?.state==='empty'?'Teď nikdo není v hovoru.':data.voice?.state==='collecting'?'Zatím sbíráme data.':'Stav hovoru teď není dostupný.');
    renderMaster(master,data.master);
   }).catch(()=>{if(!current())return;const note=portal.querySelector('.ubd-card-note');if(note)note.textContent='Pouze vybraný kanál · bez botů';for(const cls of ['.ubd-voices','.ubd-master']){const host=portal.querySelector(cls);if(host)empty(host,'Data teď nejsou dostupná. Zkus to později.');}}),
   discordPhotos&&loadGallery(current)
  ]);
  if(current()&&(!location.hash||location.hash==='#'))timer=setTimeout(loadHome,45000);
 }
 function purge(){stopGallery();generation++;clearTimeout(timer);homeUser='';ringKey='';ringIndex=0;closeMenu();document.body.classList.remove('ubd-view');profile.classList.remove('ubd-redm','ubd-show-original');profile.querySelector('.ubd-redm-shell')?.remove();if(portal.querySelector('.ubd-home-hero')){portal.replaceChildren();portal.hidden=true;}portal.classList.remove('ubd-home');}
 async function routeClub(){
  const hash=location.hash;const special=hash==='#redm'||hash==='#zebricky';
  if(!special){document.body.classList.toggle('ubd-view',!hash||hash==='#');return false;}
  if(!identity||identity.restricted){location.hash='';return true;}
  generation++;clearTimeout(timer);purgeProfile();Journal.purge();Community.purge();PortalPolish.closeCast();selection.hidden=true;portal.hidden=false;welcome.hidden=true;rail.hidden=true;document.body.classList.add('ubd-view');syncNavigation();
  if(hash==='#zebricky'){portal.innerHTML='<section class="ubd-coming">'+icon('ranks')+'<p class="ubd-eyebrow">PŘIPRAVUJEME</p><h1>Žebříčky</h1><p>Další společná kapitola Ústavu. Zatím tu žádné pořadí není.</p><a href="#">Zpět domů ↗</a></section>';document.title='Žebříčky · Ústav bez dozoru';return true;}
  const own=identity.owned[0];if(own){location.replace('#'+own);return true;}
  portal.innerHTML='<section class="ubd-coming"><h1>RedM archiv</h1><p>K tomuto účtu zatím není přiřazená vlastní postava.</p><button class="ubd-browse">Prohlédnout postavy</button></section>';portal.querySelector('button').onclick=()=>document.querySelector('.cast-toggle').click();return true;
 }
 function enterHome(){if(!identity)return;document.body.classList.add('ubd-view');welcome.hidden=true;rail.hidden=true;if(!portal.querySelector('.ubd-home-hero')||homeUser!==identity.user.id){homeUser=identity.user.id;home();}document.title='Domů · Ústav bez dozoru';syncNavigation();}
 function enhance(key){
  const person=people[key];if(!person||!identity?.access.includes(key))return;
  profile.querySelector('.ubd-redm-shell')?.remove();profile.classList.add('ubd-redm');profile.classList.remove('ubd-show-original');ringKey=key;ringIndex=0;turn=0;document.body.classList.add('ubd-view');welcome.hidden=true;rail.hidden=true;
  const end=person.chapters.findIndex(c=>/povaha a charakter|osobnost a charakter/i.test(c.title)),count=end>=0?end+1:person.chapters.length;
  const main=person.chapters.slice(0,count),extra=person.chapters.slice(count),shell=document.createElement('section');shell.className='ubd-redm-shell';
  shell.innerHTML='<header class="ubd-redm-heading"><a href="#">Domů</a><span> / RedM</span><p class="ubd-eyebrow">SOUKROMÝ ARCHIV</p><h1></h1><p class="ubd-redm-subtitle"></p><div class="ubd-archive-actions"><button class="ubd-cast">Postavy</button><a href="#journal-'+key+'">Můj deník ↗</a><a href="#atlas">Atlas ↗</a><button class="ubd-trust">Komu důvěřuji</button><a href="#edit/'+key+'" class="ubd-edit">Upravit postavu ↗</a><a href="/api/ubd/archive/download/'+key+'">Stáhnout lore ↓</a></div></header><div class="ubd-redm-layout"><div class="ubd-orbit"><div class="ubd-chapter-ring"><div class="ubd-ring-rotor" role="tablist" aria-label="Kapitoly příběhu"></div><p class="ubd-mobile-chapter" aria-hidden="true"></p><span class="ubd-ring-pointer" aria-hidden="true">▼</span></div><article class="ubd-lore-reader" id="ubd-lore-reader" tabindex="0" role="tabpanel" aria-label="Text vybrané kapitoly"><p class="ubd-period"></p><h2></h2><div class="ubd-lore-text"></div></article><div class="ubd-extra-chapters" aria-label="Další části osobního spisu"></div><p class="ubd-ring-help">Vyber kapitolu · šipky přepínají výběr · text má vlastní posun</p></div><figure class="ubd-character"><img alt="" width="1024" height="1536">'+projector()+'</figure></div><div class="ubd-archive-bottom"><p class="ubd-active-chapter" aria-live="polite"></p><button class="ubd-original-toggle" aria-expanded="false">Otevřít úplný původní archiv ↓</button></div>';
  shell.querySelector('h1').textContent=person.name;shell.querySelector('.ubd-redm-subtitle').textContent=person.nickname+' · '+person.occupation;
  const portrait=shell.querySelector('.ubd-character img');mediaImage(portrait,person.image,'(max-width:760px) 65vw, 36vw',960);portrait.alt=person.alt||person.name;
  shell.querySelector('.ubd-cast').onclick=()=>document.querySelector('.cast-toggle').click();shell.querySelector('.ubd-trust').hidden=!identity.owned.includes(key);shell.querySelector('.ubd-edit').hidden=!identity.owned.includes(key);shell.querySelector('.ubd-trust').onclick=()=>welcome.querySelector('.trust-open').click();
  shell.querySelector('.ubd-archive-actions a[href^="#journal-"]').textContent=identity.owned.includes(key)?'Můj deník ↗':'Deník postavy ↗';
  const picker=document.createElement('label');picker.className='ubd-mobile-picker';picker.append(document.createTextNode('Kapitola'));const select=document.createElement('select');select.setAttribute('aria-label','Vybrat kapitolu příběhu');person.chapters.forEach((c,i)=>select.append(new Option(String(i+1).padStart(2,'0')+' · '+c.title,i)));select.onchange=()=>show(Number(select.value),true);picker.append(select);shell.querySelector('.ubd-lore-reader').before(picker);
  function show(index,updateHash=false){
   ringIndex=index;const chapter=person.chapters[index];let angle=index<main.length?-index*360/main.length:turn;while(angle-turn>180)angle-=360;while(angle-turn< -180)angle+=360;turn=angle;shell.style.setProperty('--ring-turn',turn+'deg');
   shell.querySelectorAll('[data-chapter]').forEach(button=>{const active=Number(button.dataset.chapter)===index;button.classList.toggle('is-active',active);if(button.getAttribute('role')==='tab'){button.setAttribute('aria-selected',active);button.tabIndex=active||index>=main.length&&Number(button.dataset.chapter)===0?0:-1;const a=((Number(button.dataset.chapter)*360/main.length+turn)%360+360)%360;button.classList.toggle('ubd-label-left',a>180);}else button.setAttribute('aria-pressed',active);});
   const year=chapter.title.match(/\(([^)]+)\)\s*$/)?.[1]||'',title=chapter.title.replace(/^[IVX]+\.\s*/,'').replace(/\s*\([^)]+\)\s*$/,'');shell.querySelector('.ubd-period').textContent=year;shell.querySelector('.ubd-lore-reader h2').textContent=title;shell.querySelector('.ubd-lore-text').innerHTML=blocks(chapter.text);shell.querySelector('.ubd-lore-reader').scrollTop=0;shell.querySelector('.ubd-mobile-chapter').textContent=String(index+1).padStart(2,'0')+' · '+title;shell.querySelector('.ubd-active-chapter').textContent=String(index+1).padStart(2,'0')+' / '+String(person.chapters.length).padStart(2,'0')+' · '+title;
   select.value=String(index);shell.querySelector('.ubd-lore-reader').setAttribute('aria-label','Kapitola '+(index+1)+': '+title);
   if(updateHash)history.replaceState(null,'','#'+chapterID(key,index));
  }
  main.forEach((chapter,i)=>{const slot=document.createElement('span');slot.className='ubd-ring-slot';slot.style.setProperty('--node-angle',(i*360/main.length)+'deg');const button=document.createElement('button');button.type='button';button.id='ubd-chapter-'+i;button.dataset.chapter=i;button.setAttribute('role','tab');button.setAttribute('aria-controls','ubd-lore-reader');button.setAttribute('aria-label',chapter.title);button.title=chapter.title;button.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><span>'+escapeHTML(chapter.title.replace(/^[IVX]+\.\s*/,'').replace(/\s*\([^)]+\)\s*$/,''))+'</span>';button.onclick=()=>show(i,true);button.onkeydown=event=>{let next;if(event.key==='ArrowRight')next=(i+1)%main.length;if(event.key==='ArrowLeft')next=(i+main.length-1)%main.length;if(event.key==='Home')next=0;if(event.key==='End')next=main.length-1;if(next!==undefined){event.preventDefault();show(next,true);shell.querySelector('#ubd-chapter-'+next).focus();}};slot.append(button);shell.querySelector('.ubd-ring-rotor').append(slot);});
  extra.forEach((chapter,i)=>{const button=document.createElement('button');button.type='button';button.dataset.chapter=i+count;button.textContent=chapter.title;button.onclick=()=>show(i+count,true);shell.querySelector('.ubd-extra-chapters').append(button);});
  shell.querySelector('.ubd-original-toggle').onclick=event=>{const open=profile.classList.toggle('ubd-show-original');event.currentTarget.setAttribute('aria-expanded',open);event.currentTarget.textContent=open?'Sbalit původní archiv ↑':'Otevřít úplný původní archiv ↓';};
  profile.prepend(shell);const requested=person.chapters.findIndex((c,i)=>location.hash==='#'+chapterID(key,i));show(requested<0?0:requested);
  if(!reduced())shell.querySelector('.ubd-character').animate([{opacity:0,translate:'35px 0'},{opacity:1,translate:'0 0'}],{duration:500,easing:'ease-out'});syncNavigation();
 }
 return{init,account,purge,route:routeClub,enterHome,enhance,syncNavigation};
})();
