
import {catalog} from './dbd-catalog.mjs';
import {portraits,sheet} from './dbd-avatar-atlas.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={survivor:'Přeživší',killer:'Killer',item:'Předměty',rotation:'Kdo jde na killera?'};
const palette=['#643e72','#77414c','#3c5264','#4a3761','#73503c','#3e5b55','#60536b','#785d42'];
const format=r=>[r.character||r.player,r.item,...(r.addons||[])].filter(Boolean).join(' · ');
function initials(name){return name.replace(/^The /,'').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}
function portrait(name){const pos=portraits[name];if(!pos)return '<span class="dbd-portrait dbd-initial" aria-hidden="true">'+esc(initials(name))+'</span>';const pctX=pos[0]/(sheet.width-sheet.size)*100,pctY=pos[1]/(sheet.height-sheet.size)*100;return '<span class="dbd-portrait dbd-original" aria-hidden="true" style="--px:'+pctX+'%;--py:'+pctY+'%;--sw:'+sheet.width/sheet.size*100+'%;--sh:'+sheet.height/sheet.size*100+'%"></span>'}
function wheelPortrait(name,x,y,side){const pos=portraits[name];return pos?'<svg x="'+(x-side/2)+'" y="'+(y-side/2)+'" width="'+side+'" height="'+side+'" viewBox="'+pos[0]+' '+pos[1]+' '+sheet.size+' '+sheet.size+'" overflow="hidden"><image href="/dbd-avatar-atlas.webp" x="0" y="0" width="'+sheet.width+'" height="'+sheet.height+'"/></svg>':'<circle cx="'+x+'" cy="'+y+'" r="'+side*.42+'" fill="#20192a" stroke="#ad8dbd"/><text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle" font-size="'+side*.32+'" fill="#eadbf4" font-weight="700">'+esc(initials(name))+'</text>'}
function makeWheel(names,angle=0,characterMode=false){
 if(!names.length)return '<div class="dbd-empty-wheel">Vyber si nejdřív postavy.</div>';
 const n=names.length,step=360/n;
 return '<svg class="dbd-wheel" viewBox="0 0 420 420" style="transform:rotate('+angle+'deg)" role="img" aria-label="Kolo s '+n+' položkami">'+names.map((name,i)=>{
 const a=(i*step-90-step/2)*Math.PI/180,b=a+step*Math.PI/180,c=(a+b)/2;
 const x=t=>210+199*Math.cos(t),y=t=>210+199*Math.sin(t);
 const shape=n===1?'<circle cx="210" cy="210" r="199"': '<path d="M210 210 L'+x(a)+' '+y(a)+' A199 199 0 '+(step>180?1:0)+' 1 '+x(b)+' '+y(b)+' Z"';
 const size=n>35?8:n>16?10: n>8?12:15,txt=name.length>22&&n>8?name.slice(0,21)+'…':name;
 const rot=c*180/Math.PI,flip=rot>90&&rot<270,show=characterMode&&n<=8,rr=show?159:130;
 return shape+' fill="'+palette[i%palette.length]+'" stroke="#b09abf" stroke-width="1"/>'+(show?wheelPortrait(name,210+104*Math.cos(c),210+104*Math.sin(c),n<=5?64:52):'')+'<text x="'+(210+rr*Math.cos(c))+'" y="'+(210+rr*Math.sin(c))+'" fill="#fff" font-size="'+size+'" text-anchor="middle" dominant-baseline="middle" transform="rotate('+(n>8?rot+(flip?180:0):0)+' '+(210+rr*Math.cos(c))+' '+(210+rr*Math.sin(c))+')">'+esc(show&&txt.length>19?txt.slice(0,18)+'…':txt)+'</text>';
 }).join('')+'<circle cx="210" cy="210" r="48" fill="#21192a" stroke="#cfb0dd" stroke-width="3"/><text x="210" y="215" text-anchor="middle" fill="#f3e8f5" font-size="24" font-weight="700">DBD</text></svg>';
}
export async function open(root,api,identity){
 const status=await api('/dbd/status');if(!root.isConnected)return;
 if(!status.access){root.innerHTML='<section class="dbd-locked"><span>VÁNOČNÍ VEČER ÚSTAVU</span><h1>Vánoční DBD ruleta</h1><p>🔒 Otevře se 24. 12.</p><p>Připrav se na Bone Chill nebo customky ve 22:00.</p><a href="#">Zpět domů</a></section>';return;}
 const [prof,hist]=await Promise.all([api('/dbd/profile'),api('/dbd/history')]);if(!root.isConnected)return;
 let profile=prof.profile,history=hist.history,players=[],rotation={selected:[],used:[]},revision=0,crew=[],mode='killer',custom=false,build=false,editing=false,selectedChar='',addonOwner='',filter='',busy=false,dirty=false,sound=true,angle=0,last=null,error='',winnerOpen=false,spinAudio=null;
 const loadmap=()=>profile[custom?'customLoadouts':'loadouts'];
 const load=()=>selectedChar?(loadmap()[selectedChar]||=( {perks:[],items:[],addons:{}})):null;
 const role=()=>mode==='killer'?'killer':'survivor';
 const list=()=>mode==='rotation'?players.filter(p=>crew.includes(p.id)&&!(rotation.selected.length===crew.length&&crew.every(id=>rotation.selected.includes(id))&&rotation.used.length<crew.length&&rotation.used.includes(p.id))).map(p=>p.name):mode==='item'?(load()?.items||[]):(profile[role()]||[]).filter(c=>!build||role()==='killer'||loadmap()[c]?.items?.length);
 function initChar(){if(!profile[role()].includes(selectedChar))selectedChar=profile[role()][0]||'';const l=load();if(mode==='killer')addonOwner=selectedChar;else if(!l?.items.includes(addonOwner))addonOwner=l?.items[0]||'';}
 const checkList=(options,checked,key)=>'<div class="dbd-check-list">'+options.filter(x=>x.toLocaleLowerCase().includes(filter.toLocaleLowerCase())).map(x=>'<label><input type="checkbox" data-choice="'+key+'" value="'+esc(x)+'" '+(checked.includes(x)?'checked':'')+'>'+(key==='characters'?portrait(x):'')+'<span>'+esc(x)+'</span></label>').join('')+'</div>';
 function options(){
 if(mode==='rotation')return '<h2>Účastníci customky</h2><p>Členové Discordu s povoleným přístupem. Vyber přítomné hráče.</p><div class="dbd-check-list">'+players.map(p=>'<label><input type="checkbox" data-choice="crew" value="'+esc(p.id)+'" '+(crew.includes(p.id)?'checked':'')+'>'+esc(p.name)+'</label>').join('')+'</div><p>Vystřídáno '+rotation.used.filter(id=>crew.includes(id)).length+' z '+crew.length+'</p><button class="dbd-small" data-action="refresh-crew">Obnovit seznam členů</button>';
 initChar();
 let chars=profile[role()],l=load();
 if(editing||mode==='item'){
 return '<h2>Výbava postavy</h2><button class="dbd-small" data-action="edit">'+(mode==='item'?'Vybrat přeživšího': 'Zpět k postavám')+'</button><label class="dbd-label">Postava<select data-select="character">'+chars.map(c=>'<option '+(c===selectedChar?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label>'+
 (!l?'<p>Nejdřív si vyber postavy v příslušném kole.</p>':'<label class="dbd-label">Režim<select data-select="custom"><option value="false" '+(!custom?'selected':'')+'>Veřejná hra / Bone Chill</option><option value="true" '+(custom?'selected':'')+'>Customky</option></select></label>'+
 '<input data-filter placeholder="Hledat předmět nebo addon…" value="'+esc(filter)+'">'+
 (role()==='survivor'?'<details open><summary>Předměty ('+l.items.length+')</summary>'+checkList(catalog.items,l.items,'items')+'</details><label class="dbd-label">Addony pro<select data-select="addon">'+l.items.map(c=>'<option '+(c===addonOwner?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label>':'')+
 '<details open><summary>Addony ('+(l.addons[addonOwner]||[]).length+')</summary>'+checkList(catalog.addons[addonOwner]||[],l.addons[addonOwner]||[],'addons')+'</details>');
 }
 return '<h2>Moji '+(mode==='killer'?'killeři':'přeživší')+'</h2><p>Zaškrtni pouze postavy, které vlastníš.</p><input data-filter placeholder="Hledat postavu…" value="'+esc(filter)+'"><div class="dbd-tools"><strong>Vybráno '+chars.length+'</strong><button data-action="all">Vybrat vše</button><button data-action="none">Zrušit</button></div>'+checkList(catalog.characters[role()],chars,'characters')+'<button class="dbd-small" data-action="edit">Nastavit výbavu a addony</button>';
 }
 function winnerCard(){if(!winnerOpen||!last)return '';const title=last.player||(mode==='item'?last.item:last.character),sub=mode==='item'?last.character:last.item;return '<div class="dbd-winner-backdrop"><section class="dbd-winner" role="dialog" aria-modal="false" aria-label="Vylosovaný výsledek"><p class="dbd-winner-overline">VYLOSOVÁNO</p>'+(last.character?portrait(last.character):'<span class="dbd-portrait dbd-initial">'+esc(initials(title||''))+'</span>')+'<h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+((last.addons||[]).length?'<div class="dbd-winner-addons">'+last.addons.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'')+'<button data-action="close-result">Pokračovat</button></section></div>'}
 function render(preserve=false){
 if(!root.isConnected)return;const scrolls=preserve?[...root.querySelectorAll(".dbd-check-list")].map(x=>x.scrollTop):[],details=preserve?[...root.querySelectorAll("details")].map(x=>x.open):[];
 const names=list();root.innerHTML='<header class="dbd-title"><div><p class="dbd-eyebrow">MENU / DBD</p><h1>Vánoční DBD ruleta</h1><p>24. prosince · 22:00 · Bone Chill / Customky</p></div><div class="dbd-event">VÁNOČNÍ VEČER ÚSTAVU<br><small>Společné losování</small></div></header>'+
 '<div class="dbd-tabs">'+Object.entries(labels).map(([k,l])=>'<button data-mode="'+k+'" '+(mode===k?'aria-current="page"':'')+'>'+l+'</button>').join('')+'<button class="dbd-sound" data-action="sound">Zvuk: '+(sound?'zapnutý':'vypnutý')+'</button></div>'+
 '<div class="dbd-grid"><section class="dbd-panel dbd-game"><div class="dbd-panel-head"><div><h2>'+esc(mode==='rotation'?'Střídání killerů':mode==='item'?'Kolo předmětů':mode==='killer'?'Kolo killerů':'Kolo přeživších')+'</h2><p>'+ (mode==='rotation'?'Každý jednou, pak nové kolo.':'Losuje se pouze z tvých vybraných možností.')+'</p></div><span class="dbd-count">'+names.length+' položek</span></div>'+
 '<div class="dbd-wheel-shell"><div class="dbd-pointer"></div>'+makeWheel(names,angle,mode==='killer'||mode==='survivor')+winnerCard()+'</div><button class="dbd-spin" data-action="spin" '+(busy||!names.length?'disabled':'')+'>'+(busy?'LOSOVÁNÍ…':'ZATOČIT KOLEM')+'</button>'+
 (mode==='killer'||mode==='survivor'?'<div class="dbd-build"><label><input type="checkbox" data-toggle="build" '+(build?'checked':'')+'> Vylosovat i výbavu / addony</label><select data-select="custom"><option value="false" '+(!custom?'selected':'')+'>Veřejná hra</option><option value="true" '+(custom?'selected':'')+'>Customky</option></select></div>':'')+
 '<p class="dbd-result" aria-live="polite">'+(error?esc(error):last?((last.character&&mode!=='item'?portrait(last.character):'')+esc(format(last))):'')+'</p></section>'+
 '<aside><section class="dbd-panel dbd-settings">'+options()+(mode==='rotation'?'':'<button class="dbd-save" data-action="save" '+(dirty?'':'disabled')+'>'+(dirty?'Uložit výběr':'Výběr uložen')+'</button>')+'</section><section class="dbd-panel dbd-history"><h2>Průběh večera</h2><div class="dbd-history-list">'+(history.length?history.slice(0,12).map(h=>'<div><small>'+esc(h.display_name)+' · '+esc(labels[h.mode]||h.mode)+' · '+new Date(h.created_at).toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Prague'})+'</small><strong>'+esc(format(h.result))+'</strong></div>').join(''):'<p>Zatím nikdo nelosoval.</p>')+'</div><button class="dbd-small" data-action="refresh">Obnovit historii</button></section></aside></div><p class="dbd-foot">Katalog názvů: FogIndex (MIT) a <a href="https://deadbydaylight.com/game/characters/" target="_blank" rel="noopener noreferrer">oficiální katalog DBD</a>. Vlastní stylizované ikony. Dead by Daylight a názvy postav patří Behaviour Interactive a příslušným držitelům práv. Neoficiální nekomerční fanouškovský nástroj. Vlastní výběr, nikoliv živý inventář.</p>';if(preserve){[...root.querySelectorAll('details')].forEach((el,i)=>{if(details[i]!==undefined)el.open=details[i]});[...root.querySelectorAll('.dbd-check-list')].forEach((el,i)=>el.scrollTop=scrolls[i]||0);}
 }
 function setValues(key,val,checked){let a;
 if(key==='characters')a=profile[role()];
 else if(key==='crew')a=crew;
 else if(key==='addons')a=(load().addons[addonOwner]||=[]);
 else a=load()[key];
 if(checked&&!a.includes(val))a.push(val);else if(!checked&&a.includes(val))a.splice(a.indexOf(val),1);
 if(key!=='crew')dirty=true;angle=0;last=null;error='';
 }
 async function refreshCrew(){const p=await api('/dbd/participants');players=p.players;rotation=p.rotation;revision=p.revision;crew=(crew.length?crew:rotation.selected).filter(id=>players.some(x=>x.id===id));}
 async function save(){if(!dirty)return;const data=await api('/dbd/profile',{method:'PUT',body:JSON.stringify(profile)});profile=data.profile;dirty=false;}
 function audioStart(){if(!sound)return null;try{const ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});return ac}catch{return null}}
 function tick(ac,t,frequency=420,volume=.032,duration=.04){if(!ac||ac.state==='closed')return;try{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(frequency*.68,t+duration);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+duration+.01)}catch{}}
 function spinTicks(ac){if(!ac)return;let t=0;while(t<2.9){tick(ac,ac.currentTime+t,390+Math.random()*110,.023,.042);t+=.056+.26*Math.pow(t/3,2.4)}}
 function tone(ac){if(!ac)return;const t=ac.currentTime;[523,659,784].forEach((f,i)=>tick(ac,t+i*.085,f,.04,.22));setTimeout(()=>{if(ac.state!=='closed')ac.close().catch(()=>{})},700)}
 function stopSound(){if(spinAudio&&spinAudio.state!=='closed')spinAudio.close().catch(()=>{});spinAudio=null}
 root.onchange=e=>{if(busy)return;const t=e.target;if(t.dataset.choice){setValues(t.dataset.choice,t.value,t.checked);render(true)}else if(t.dataset.toggle){build=t.checked;angle=0;render()}else if(t.dataset.select){if(t.dataset.select==='character'){selectedChar=t.value;addonOwner='';}else if(t.dataset.select==='addon')addonOwner=t.value;else custom=t.value==='true';angle=0;render()}};
 root.oninput=e=>{if(e.target.hasAttribute('data-filter')){const pos=e.target.selectionStart;filter=e.target.value;render(true);const i=root.querySelector('[data-filter]');i?.focus();i?.setSelectionRange(pos,pos)}};
 root.onclick=async e=>{
 const t=e.target.closest('button');if(!t||busy)return;
 if(t.dataset.mode){mode=t.dataset.mode;filter='';editing=false;last=null;winnerOpen=false;error='';angle=0;initChar();render();if(mode==='rotation'){try{await refreshCrew();}catch(e){error=e.message;}if(mode==='rotation')render();}return;}
 const act=t.dataset.action;
 try{
 if(act==='sound'){sound=!sound;if(!sound)stopSound();render();}
 if(act==='close-result'){winnerOpen=false;render();root.querySelector('[data-action=spin]')?.focus();}
 if(act==='edit'){if(mode==='item'){mode='survivor';editing=false;}else editing=!editing;filter='';render();}
 if(act==='all'||act==='none'){profile[role()]=act==='all'?[...catalog.characters[role()]]:[];dirty=true;angle=0;render();}
 if(act==='save'){await save();render();}
 if(act==='refresh'){history=(await api('/dbd/history')).history;if(mode==='rotation')await refreshCrew();render()}
 if(act==='refresh-crew'){await refreshCrew();render()}
 if(act==='spin'){
  busy=true;error='';last=null;winnerOpen=false;spinAudio=audioStart();if(mode==='rotation'&&crew.length<2)throw Error('Vyber nejméně dva přítomné členy.');await save();const ns=list();if(!ns.length)throw Error('Vyber dostupné možnosti.');render();
  const response=await api('/dbd/roll',{method:'POST',body:JSON.stringify({mode,build,custom,character:selectedChar,players:crew,revision})});
  if(!root.isConnected)return;const result=response.result,chosen=mode==='item'?result.item:mode==='rotation'?result.player:result.character,idx=mode==='rotation'?players.filter(p=>crew.includes(p.id)&&!(rotation.selected.length===crew.length&&crew.every(id=>rotation.selected.includes(id))&&rotation.used.length<crew.length&&rotation.used.includes(p.id))).findIndex(p=>p.id===result.playerId):ns.indexOf(chosen);
  const target=360*Math.ceil(angle/360)+1800-(idx<0?0:idx*360/ns.length);
  const wheel=root.querySelector('.dbd-wheel');if(wheel){wheel.style.transition=matchMedia('(prefers-reduced-motion: reduce)').matches?'none':'transform 3s cubic-bezier(.16,.7,.15,1)';wheel.style.transform='rotate('+target+'deg)';}if(!matchMedia('(prefers-reduced-motion: reduce)').matches)spinTicks(spinAudio);
  await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?30:3050));if(!root.isConnected){stopSound();return;}
  angle=target%360;last=result;winnerOpen=true;if(result.rotation){rotation=result.rotation;revision=result.revision;angle=0;}
  history=(await api('/dbd/history')).history;tone(spinAudio);spinAudio=null;busy=false;render();root.querySelector('[data-action=close-result]')?.focus({preventScroll:true});
 }
 }catch(err){stopSound();busy=false;error=err.message;render()}
 };
 initChar();render();root.addEventListener('keydown',e=>{if(e.key==='Escape'&&winnerOpen){winnerOpen=false;render();root.querySelector('[data-action=spin]')?.focus()}});
}
export async function admin(root,api){
 const status=await api('/dbd/status');if(!status.owner){root.textContent='Pouze správce.';return;}
 let data=await api('/dbd/admin'),msg='';
 const render=()=>{if(!root.isConnected)return;root.innerHTML='<header class="dbd-title"><div><p class="dbd-eyebrow">SPRÁVCE / DBD</p><h1>Přístup k DBD ruletě</h1><p>Odemčení všem členům 24. prosince v 00:00 českého času.</p></div></header><section class="dbd-panel dbd-admin"><h2>Členové Discordu</h2><p>Vlastník má přístup vždy. Změny platí ihned.</p><div class="dbd-admin-list">'+data.members.map(m=>'<div class="dbd-member"><img src="'+esc(m.avatar)+'" alt=""><span>'+esc(m.name)+'<small>'+ (m.owner?'Vlastník':m.override===null?'Podle data otevření':m.allowed?'Povolen ručně':'Zakázán ručně')+'</small></span><label><input type="checkbox" data-member="'+esc(m.id)+'" '+(m.allowed?'checked':'')+' '+(m.owner?'disabled':'')+'> Přístup</label>'+(!m.owner?'<button data-reset="'+esc(m.id)+'">Výchozí</button>':'')+'</div>').join('')+'</div><form><label>Discord ID člena, který není v seznamu<input name="member" required pattern="[0-9]{17,20}" inputmode="numeric"></label><button>Povolit přístup</button></form><p aria-live="polite">'+esc(msg)+'</p></section>'};
 async function update(userId,allowed){try{await api('/dbd/admin/grant',{method:'POST',body:JSON.stringify({userId,allowed})});data=await api('/dbd/admin');msg='Uloženo.'}catch(e){msg=e.message}render()}
 root.onchange=e=>{if(e.target.dataset.member){e.target.disabled=true;update(e.target.dataset.member,e.target.checked)}};
 root.onclick=e=>{const b=e.target.closest('[data-reset]');if(b){b.disabled=true;update(b.dataset.reset,null)}};
 root.onsubmit=e=>{e.preventDefault();update(new FormData(e.target).get('member'),true)};
 render();
}
