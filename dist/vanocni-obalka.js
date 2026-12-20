(() => {

  const api='/api/ubd/club/christmas', adminMode=new URLSearchParams(location.search).get('vanocni-nahled')==='1', key='ubd-christmas-opened-2026';

  let active=null, checked=false;

  async function check() {

    try {

      const r=await fetch(api+(adminMode?'/admin':''),{cache:'no-store',credentials:'same-origin'});

      if (!r.ok) { active?.remove(); active=null; return; }

      const state=await r.json(); if (!state.available || (!adminMode&&Date.now()>Date.parse(state.endsAt))) {active?.remove();active=null;return;}

      if (!active && !checked) { checked=true; active=adminMode?mountAdmin(state):mount(state); }

    } catch { /* fail closed; an already mounted greeting also has an expiry timer */ }

  }

  function mountAdmin(state) {

    const host=document.createElement('div');host.id='ubd-christmas-admin';

    host.innerHTML='<dialog open class="xmas-dialog xmas-admin" aria-labelledby="admin-title"><section class="xmas-card"><a class="xmas-close" aria-label="Zpátky do Klubovny" href="/">×</a><div class="xmas-mark">POUZE PRO SPRÁVCE</div><h2 id="admin-title">Vánoční přání</h2><p class="xmas-for">Soukromý náhled před Štědrým dnem.</p><div class="xmas-admin-list"></div><audio controls preload="none" aria-label="Náhled přání" hidden></audio><p class="xmas-note" aria-live="polite"></p><p class="xmas-credit">Hudba: <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100369" rel="noopener noreferrer">Kevin MacLeod</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a> · zkráceno a smícháno s hlasem</p></section></dialog>';

    document.body.append(host);

    const dialog=host.querySelector('dialog');dialog.removeAttribute('open');dialog.showModal();

    const list=host.querySelector('.xmas-admin-list'),note=host.querySelector('.xmas-note');
    const unused=host.querySelector('audio');unused?.remove();
    let preview=null, ownerAvatar='';
    fetch('/api/ubd/auth/session',{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(s=>{
      if(s?.authenticated&&s.user?.id==='417061947759001600')ownerAvatar=s.user.avatar||'';
    }).catch(()=>{});
    dialog.addEventListener('cancel',e=>{e.preventDefault();location.assign('/');});
    for(const g of Array.isArray(state.greetings)?state.greetings:[]){
     if(!g||!/^[a-z0-9_-]{1,32}$/.test(g.id))continue;
     const b=document.createElement('button');b.type='button';b.className='xmas-play';b.textContent='Otevřít obálku: '+g.name;
     b.addEventListener('click',()=>{
      dialog.close();
      preview=mount({recipient:g.name,avatar:ownerAvatar},{
        audio:api+'/admin/'+encodeURIComponent(g.id)+'/audio',
        finish(){preview=null;if(host.isConnected){dialog.showModal();b.focus();}}
      });
     });list.append(b);
    }
    if(!list.children.length)note.textContent='Žádné přání ještě není uložené.';
    return {remove(){preview?.remove();host.remove();}};
  }
  function mount(state, preview) {

    const host=document.createElement('div'); host.id='ubd-christmas';

    host.innerHTML='<dialog class="xmas-dialog" aria-labelledby="xmas-title"><section class="xmas-card"><button class="xmas-close" type="button" aria-label="Zavřít přání">×</button><div class="xmas-mark">ÚSTAV BEZ DOZORU</div><div class="xmas-picture"><img alt="" hidden><span aria-hidden="true">✷</span></div><div class="xmas-kicker">24. PROSINCE</div><h2 id="xmas-title">Máš vánoční přání</h2><p class="xmas-for"></p><button class="xmas-envelope" aria-label="Otevřít přání" type="button"><span aria-hidden="true">✦</span></button><button class="xmas-play" type="button">Otevřít přání</button><audio controls preload="none" hidden></audio><p class="xmas-note" aria-live="polite"></p><p class="xmas-credit">Hudba: <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100369" rel="noopener noreferrer">Kevin MacLeod</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a> · zkráceno a smícháno s hlasem</p></section></dialog>';

    document.body.append(host);

    const q=s=>host.querySelector(s), d=q('dialog'), a=q('audio'), pic=q('img'), note=q('.xmas-note'), envelope=q('.xmas-envelope'), play=q('.xmas-play');

    a.src=preview?.audio||api+'/audio'; a.setAttribute('aria-label','Přehrávač vánočního přání');

    if (typeof state.avatar==='string' && state.avatar) {

      try {const u=new URL(state.avatar,location.origin);if (u.origin===location.origin||u.protocol==='https:'&&u.hostname==='cdn.discordapp.com'||location.hostname==='localhost'&&u.hostname==='localhost'){pic.src=u.href;pic.addEventListener('load',()=>{pic.hidden=false;q('.xmas-picture span').hidden=true;});}}catch{}

    }

    q('.xmas-for').textContent=state.recipient?'Pro tebe, '+state.recipient+'.':'Jen pro tebe.';

    function remember(){if(preview)return;try{localStorage.setItem(key+':'+state.seenKey,'1');}catch{}}

    let bell;

    function attachBell() {

      const current=document.querySelector('header .ubd-bell');

      if(!current||current===bell)return;

      detachBell();bell=current;bell.onclick=null;bell.setAttribute('data-xmas-ready','');bell.hidden=false;

      bell.setAttribute('aria-label','Znovu přehrát vánoční přání');bell.title='Znovu přehrát vánoční přání';

      bell.addEventListener('click',replay);

    }

    function detachBell(){if(bell){bell.removeEventListener('click',replay);bell.removeAttribute('data-xmas-ready');bell.hidden=true;bell=null;}}

    const watcher=new MutationObserver(attachBell);if(!preview){watcher.observe(document.body,{childList:true,subtree:true});attachBell();}

    function show(){if(!d.open)d.showModal();}

    function replay(){show();openGift();}

    function close(){remember();if(d.open)d.close();}

    function openGift(){

      remember();d.classList.add('xmas-open');envelope.hidden=true;play.hidden=true;a.hidden=false;

      q('#xmas-title').textContent='Krásné Vánoce';note.textContent='';

      a.play().catch(()=>{if(d.open)note.textContent='Pro přehrání stiskni tlačítko Play.';});

      a.focus();

    }

    q('.xmas-close').addEventListener('click',close);

    for(const b of [play,envelope])b.addEventListener('click',openGift);

    d.addEventListener('close',()=>{remember();a.pause();try{a.currentTime=0;}catch{}if(preview){cleanup();preview.finish();}else bell?.focus();});

    a.addEventListener('ended',close);

    a.addEventListener('error',()=>{if(d.open)note.textContent='Přání se nepodařilo načíst. Pokud je ještě 24. prosince, zkus stránku obnovit.';});

    let seen=false;try{seen=localStorage.getItem(key+':'+state.seenKey)==='1';}catch{}

    if(preview||!seen)show();

    const cleanup=()=>{clearTimeout(timer);watcher.disconnect();detachBell();a.pause();a.removeAttribute('src');a.load();host.remove();};

    const timer=preview?null:setTimeout(cleanup,Math.max(0,Date.parse(state.endsAt)-Date.now()));

    return {remove:cleanup};

  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check,{once:true});else check();

  setInterval(()=>{if(active)check();},30000);

  document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!active)checked=false;check();}});

})();