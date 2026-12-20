import {attachTV,roomTime} from './room404-tv.mjs';
import {makePhoto} from './room404-duo.mjs';
import {roomSound} from './room404-sound.mjs';
import {perform} from './room404-motion.mjs';
import {character,options,sample,defaultFace} from './room404-art.mjs';
import {skins,floor,selfie,sofaBack} from './room404-props.mjs';
if(!document.querySelector('link[data-room404]')){
 const style=document.createElement('link');
 style.rel='stylesheet';style.href=new URL('./room404.css',import.meta.url);style.dataset.room404='';
 document.head.append(style);
}
const groups={base:'Základ postavy',eyes:'Tvar očí',color:'Barva očí',brows:'Obočí',mouth:'Pusa',suit:'Kombinéza',visor:'Hledí',patch:'Nášivka'};
const actions={
 fridge:{id:'feed',label:'Lednička',hint:'jídlo',line:'Mňam! Tenhle burger bodnul.',stat:'food'},
 sofa:{id:'sleep',label:'Gauč',hint:'spánek',line:'To jsem se krásně vyspal!',stat:'energy'},
 console:{id:'play',label:'Ovladač',hint:'hraní',line:'Nový rekord! Ještě jedno kolo?',stat:'mood'}
};
const drink={id:'drink',line:'To bodlo!',stat:null};
const names={food:'Sytost',energy:'Energie',mood:'Nálada'};
const header=title=>`<header class="r4-title"><div><p>Menu / Ústaváček</p><h1>${title}</h1></div></header>`;
const message=stats=>stats.food<30?'Nemáš něco k jídlu?':stats.energy<25?'Potřebuju si zdřímnout.':stats.mood<30?'Dáme si hru?':stats.food<75?'Je v lednici ještě burger?':'Tak co dneska podnikneme?';
export async function open(root,api){
 const $=s=>root.querySelector(s);
 const active=()=>root.isConnected&&location.hash==='#ustavacek';
 const request=(body)=>api('/room404',body?{method:'POST',body:JSON.stringify(body)}:{});
 root.textContent='Otevírám pokoj…';
 try{
  const state=await request();
  if(!active())return;
  if(state.pet)room(state);else creator();
 }catch{
  root.innerHTML='<p>Pokoj se nepodařilo načíst.</p><button class="r4-primary">Zkusit znovu</button>';
  $('button').onclick=()=>open(root,api);
 }
 function creator(existing,draft){
  const face={...defaultFace,...existing?.face,...draft};
  const starting={boy:{suit:'ocean',visor:'night',eyes:'dot',patch:'bolt'},girl:{suit:'violet',visor:'teal',eyes:'arc',patch:'star'},neutral:{suit:'moss',visor:'violet',eyes:'round',patch:'ubd'}};
  if(!existing&&!draft){
   root.innerHTML=header('Vytvoř si Ústaváčka')+'<section class="r4-start"><p class="r4-step">1 / 2</p><h2>Jaký bude tvůj Ústaváček?</h2><p>Vyber základ. V dalším kroku si upravíš obličej, hledí, oblečení i nášivku.</p><div class="r4-bases">'+Object.entries(starting).map(([base,preset])=>'<button class="r4-base" type="button" data-base="'+base+'">'+character({face:{...defaultFace,...preset,base}})+'<strong>'+options.base[base]+'</strong></button>').join('')+'</div></section>';
   root.querySelectorAll('.r4-base').forEach(button=>button.onclick=()=>{const base=button.dataset.base;creator(null,{...starting[base],base});$('.r4-title h1').tabIndex=-1;$('.r4-title h1').focus({preventScroll:true});window.scrollTo(0,0);});
   return;
  }
  root.innerHTML=header(existing?'Upravit Ústaváčka':'Dolaď svého Ústaváčka')+`<div class="r4-admit">
   <div class="r4-preview"><div class="r4-number">Pokoj 404</div>
    <div class="r4-tiles">${floor}</div><div class="r4-model"></div>
    <span class="r4-name">Ústaváček</span>
   </div>
   <form>
    ${existing?'':'<p class="r4-step">2 / 2</p>'}
    <label for="r4-name">Jméno Ústaváčka</label>
    <input required id="r4-name" name="pet" autocomplete="off" maxlength="24" placeholder="Jak se bude jmenovat?">
    ${Object.entries(options).filter(([key])=>existing||key!=='base').map(([key,choices])=>`<fieldset><legend>${groups[key]}</legend>
     <div class="r4-options">${Object.entries(choices).map(([id,label])=>`<label title="${label}"><input type="radio" name="${key}" value="${id}" aria-label="${label}" ${face[key]===id?'checked':''}><span>${sample(key,id)}</span></label>`).join('')}</div>
    </fieldset>`).join('')}
    <button class="r4-primary" type="submit">${existing?'Uložit vzhled':'Přijmout do Ústavu'} <span aria-hidden="true">→</span></button>
    ${existing?'<button class="r4-flat r4-back" type="button">Zpět bez změn</button>':'<button class="r4-flat r4-back" type="button">Zpět na výběr základu</button>'}
    <p role="alert"></p>
   </form></div>`;
  const form=$('form'),input=$('#r4-name'),submit=form.querySelector('[type=submit]');
  if(existing){input.value=existing.name;$('.r4-name').textContent=existing.name;}
  $('.r4-back').onclick=()=>{if(existing)open(root,api);else creator();};
  const paint=()=>{$('.r4-model').innerHTML=character({face,outfit:'ubd'});};
  paint();
  input.oninput=()=>{$('.r4-name').textContent=input.value.trim()||'Ústaváček';input.setCustomValidity('');};
  form.onchange=e=>{if(Object.hasOwn(face,e.target.name)){face[e.target.name]=e.target.value;paint();}};
  form.onsubmit=async e=>{
   e.preventDefault();
   if(submit.disabled)return;
   if(!input.value.trim()){input.setCustomValidity('Zadej jméno.');input.reportValidity();return;}
   submit.disabled=true;
   try{const state=await request({action:existing?'style':'admit',face,name:input.value.trim()});if(active()){room(state);window.scrollTo(0,0);}}
   catch(err){if(active()){$('[role=alert]').textContent=err.message;submit.disabled=false;}}
  };
 }
 function room({pet,room:items,stats,social}){
  let pending=false,reset,autoTimer,autoRun,autoController,autoIndex=0,lastMove=0,ambientLoop=false;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  root.innerHTML=header('Pokoj č. 404')+`<div class="r4-scene" data-wall="${items.wall}">
   <button type="button" class="r4-sound" aria-label="Zvuk zap/vyp">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
     <path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="r4-waves" d="M16 8q4 4 0 8m3-11q7 7 0 14"/><path class="r4-cross" d="m16 9 6 6m0-6-6 6"/>
    </svg><span></span>
   </button>
   <div class="r4-idle-note" aria-hidden="true" hidden></div>
   <div class="r4-visitor" hidden><div></div><b></b></div>
   <div class="r4-room-wall" aria-hidden="true">
     <div class="r4-window">
       <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice">
         <rect class="r4-sky" width="360" height="160" fill="#192139"/>
         <circle class="r4-sun" cx="98" cy="40" r="20" fill="#ffefb0"/>
         <circle class="r4-moon" cx="229" cy="38" r="15" fill="#f3cf92"/>
         <path class="r4-stars" d="M22 30h2m32-10h2m62 24h2m44-20h2m32 26h2m110-22h2m25 33h2m-252 1h2" stroke="#e1cce9" stroke-width="2" stroke-linecap="round"/>
         <path d="M0 119Q69 53 131 103T256 96Q303 68 360 112V160H0Z" fill="#3c354e"/>
         <path d="M0 133H18v-22h33v13h14V94h29v39h25v-20h46v10h19V87h29v35h19v-14h28v26h24V98h49v24h27v38H0Z" fill="#252235"/>
         <path d="M23 118h10m40-15h14m-14 8h14m61 9h8m40-24h12m-12 9h12m91 1h10m7 0h9m-26 8h10m7 0h9" stroke="#efaf72" stroke-width="2" stroke-opacity=".7"/>
       </svg>
       <div class="r4-snow" aria-hidden="true">${Array.from({length:22},(_,i)=>'<i style="--x:'+((i*37+7)%100)+'%;--y:'+((i*29+13)%98)+'%;--s:'+(2+(i*3)%4)+'px;--delay:-'+(i*.83)+'s;--speed:'+(4+(i*7)%7+i*.23)+'s"></i>').join('')}<span></span></div>
     </div>
     <svg class="r4-holiday-lights" viewBox="0 0 300 44" aria-hidden="true"><path d="M4 4Q150 54 296 4" fill="none" stroke="#485741" stroke-width="2"/><g fill="#ffd58d"><circle cx="16" cy="10" r="3"/><circle cx="53" cy="20" r="3"/><circle cx="90" cy="27" r="3"/><circle cx="130" cy="31" r="3"/><circle cx="170" cy="31" r="3"/><circle cx="210" cy="27" r="3"/><circle cx="247" cy="20" r="3"/><circle cx="284" cy="10" r="3"/></g></svg>
     <div class="r4-wall-shelf"><i></i><i></i><i></i><i></i></div>
     <div class="r4-wall-lamp"></div>
   </div>
   <div class="r4-number" data-decor="${items.decor}">Pokoj 404</div>
   <div class="r4-tiles" data-floor="${items.floor}">${floor}</div>
   <div class="r4-rug" aria-hidden="true"><i></i></div>
   ${Object.entries(actions).map(([slot,action])=>`<button class="r4-object r4-${slot}" type="button" data-slot="${slot}" data-skin="${items[slot]}" aria-label="${action.label} · ${action.hint}">${skins[items[slot]]}${slot==='sofa'?sofaBack:''}<span>${action.label}<b> · ${action.hint}</b></span></button>`).join('')}
   <svg class="r4-holiday-tree" viewBox="0 0 120 165" aria-hidden="true"><ellipse cx="60" cy="154" rx="43" ry="7" fill="#170e1b" opacity=".65"/><path d="M50 132h20l-4 19H54Z" fill="#9e6751"/><path d="M60 14 29 60h14L21 92h15L12 133q48 19 96 0L84 92h15L77 60h14Z" fill="#365849" stroke="#769283" stroke-width="3"/><path d="m60 3 4 8 9 2-7 6 2 9-8-4-8 4 2-9-7-6 9-2Z" fill="#ffda91"/><g fill="#f0ba6c"><circle cx="45" cy="60" r="4"/><circle cx="73" cy="78" r="4"/><circle cx="37" cy="102" r="4"/><circle cx="83" cy="115" r="4"/></g><g fill="#c19cd5"><circle cx="69" cy="51" r="4"/><circle cx="52" cy="87" r="4"/><circle cx="57" cy="119" r="4"/></g></svg>
   <div class="r4-tv-set"><div class="r4-tv-glass"><div class="r4-tv-pattern" aria-hidden="true"><i></i><i></i><b></b></div><div class="r4-tv-screen" hidden></div></div><button type="button" class="r4-tv-open" aria-label="Zapnout televizi"><span>📺 Zapnout TV</span></button></div>
   <div class="r4-fridge-picker" role="group" aria-label="Obsah ledničky" hidden>
    <button class="r4-shelf-pick r4-pick-burger" type="button" data-choice="feed" aria-label="Vzít burger"><span>Burger</span></button>
    <button class="r4-shelf-pick r4-pick-drink" type="button" data-choice="drink" aria-label="Vzít pití"><span>Pití</span></button>
    <button class="r4-fridge-close" type="button" aria-label="Zavřít ledničku">×</button>
   </div>
   <div class="r4-actor"><p aria-live="polite"></p><div class="r4-model"></div></div>
  </div>
  <section class="r4-tv" aria-label="Televize Pokoje 404" hidden><div class="r4-tv-top"><strong>Televize 404</strong><button class="r4-flat r4-tv-off" type="button">Vypnout TV</button></div><div class="r4-tv-remote"><button class="r4-flat" type="button" data-program="0" aria-pressed="false">1 · Gympl</button><button class="r4-flat" type="button" data-program="1" aria-pressed="false">2 · Instalatér z Tuchlovic</button></div><p role="status"></p><div class="r4-tv-controls"><button type="button" class="r4-flat r4-tv-toggle" disabled>Přehrát</button><label>Hlasitost TV <input type="range" min="0" max="100" step="1" value="55" aria-label="Hlasitost televize"></label><a target="_blank" rel="noopener noreferrer" hidden>Otevřít na YouTube ↗</a><button type="button" class="r4-flat r4-tv-arcade">Hrát na konzoli</button></div></section>
  <div class="r4-under"><span>Klepni na ledničku, gauč nebo ovladač.</span>
  <button type="button" class="r4-flat r4-door-toggle">🚪 Dveře <small></small></button>
  <button type="button" class="r4-flat r4-style">Upravit vzhled</button>
  <button type="button" class="r4-flat r4-duo-button" hidden>Společná fotka</button>
  <button type="button" class="r4-self"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4"/></svg> Hladová selfie</button></div>
  <dialog class="r4-door-panel" aria-label="Dveře Pokoje 404"><form method="dialog"><button class="r4-close" aria-label="Zavřít">×</button></form><section></section></dialog>
  <dialog class="r4-duo" aria-label="Společná fotka z návštěvy"><form method="dialog"><button class="r4-close" aria-label="Zavřít">×</button></form><section><h2>Společná fotka</h2><p aria-live="polite"></p><img alt="Dva Ústaváčci sedí na gauči v Pokoji 404" hidden><a class="r4-download" download="pokoj-404-navsteva.png" hidden>Stáhnout PNG</a></section></dialog>
  <dialog class="r4-photo" aria-label="Náhled hladové selfie"><form method="dialog"><button aria-label="Zavřít">×</button></form></dialog>`;
  $('.r4-title').insertAdjacentHTML('beforeend',`<aside><strong></strong><div class="r4-stats">${Object.entries(names).map(([key,title])=>`<span>${title} <em data-stat="${key}"></em></span>`).join('')}</div></aside>`);
  $('aside strong').textContent=pet.name;
  const scene=$('.r4-scene'),bubble=$('.r4-actor p'),model=$('.r4-model'),dialog=$('.r4-photo'),door=$('.r4-door-panel'),duo=$('.r4-duo');
  const duoButton=$('.r4-duo-button');
  let doorBusy=false,doorReading=false,visitId,visitPet,unread=0,tvOpening=false,tvOn=false;
  const tvPanel=$('.r4-tv'),tvButton=$('.r4-tv-open');
  function lightRoom(){const time=roomTime();scene.dataset.light=time.light;scene.dataset.festive=String(time.festive);}
  lightRoom();const lightTimer=setInterval(lightRoom,60000);
  const tv=attachTV(tvPanel,{screen:$('.r4-tv-screen'),closed(){tvOn=false;delete scene.dataset.tv;tvButton.setAttribute('aria-expanded','false');queueIdle();},changed(){sound.stop();}});
  tvButton.setAttribute('aria-expanded','false');
  tvButton.onclick=async()=>{
   if(pending||tvOpening)return;
   if(tvOn){tv.close();tvButton.focus({preventScroll:true});return;}
   tvOpening=true;tvOn=true;ambientLoop=false;clearTimeout(autoTimer);clearTimeout(reset);
   try{const stopped=stopAuto();if(stopped)await stopped;if(!active()||!scene.isConnected)return;
    scene.dataset.tv='on';tvButton.setAttribute('aria-expanded','true');tv.open();}finally{tvOpening=false;}
  };
  const visitor=$('.r4-visitor');
  function updateSocial(next){
   if(!next)return;
   social=next;
   const visit=next.visit, count=next.inbox.length;
   duoButton.hidden=!visit;
   if(count!==unread){unread=count;$('.r4-door-toggle small').textContent=count?'('+count+')':'';}
   const signature=JSON.stringify(visit||null);
   if(signature!==visitId){
    visitId=signature;visitPet=visit?.pet;
    visitor.hidden=!visit;
    if(visit){visitor.firstElementChild.innerHTML=character(visit.pet);visitor.lastElementChild.textContent=visit.pet.name+(visit.side==='host'?' · návštěva':' · hostitel');}
    else{visitor.firstElementChild.innerHTML='';visitor.lastElementChild.textContent='';}
   }
  }
  function showDoor(){
   const panel=door.querySelector('section');
   panel.innerHTML='<h2>Dveře Pokoje 404</h2><p class="r4-door-info" aria-live="polite"></p><div class="r4-mail"></div><form class="r4-compose"><label>Komu<select name="to" required></select></label><label>Vzkaz<textarea name="note" maxlength="160" rows="2" placeholder="Co mu necháš u dveří?"></textarea></label><div><button class="r4-flat" type="submit">Nechat vzkaz</button><button class="r4-flat" type="button" data-invite>Pozvat k sobě</button></div></form>';
   const feedback=panel.querySelector('.r4-door-info'),mail=panel.querySelector('.r4-mail'),form=panel.querySelector('.r4-compose');
   const action=(parent,title,body)=>{const b=document.createElement('button');b.className='r4-flat';b.type='button';b.textContent=title;b.onclick=()=>mutateDoor(body);parent.append(b);};
   const item=label=>{const el=document.createElement('article'),p=document.createElement('p');p.textContent=label;el.append(p);mail.append(el);return el;};
   if(social?.visit){const v=social.visit;action(item(v.side==='host'?v.pet.name+' je u tebe na návštěvě.':'Jsi na návštěvě u '+v.pet.name+'.'),'Ukončit návštěvu',{mode:'leave',id:v.id});}
   if(social?.outgoing){action(item('Čeká se, až '+social.outgoing.name+' přijme pozvánku.'),'Zrušit pozvánku',{mode:'leave',id:social.outgoing.id});}
   for(const n of social?.inbox||[]){
    const entry=item(n.kind==='note'?n.name+': '+n.note:n.name+' tě zve na návštěvu.');
    if(n.kind==='visit')action(entry,'Přijmout',{mode:'accept',id:n.id});
    action(entry,n.kind==='visit'?'Odmítnout':'Uklidit',{mode:'dismiss',id:n.id});
   }
   if(!mail.children.length)item('U dveří zatím nic není.');
   for(const p of social?.parties||[]){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;form.elements.to.append(o);}
   if(!form.elements.to.options.length){form.hidden=true;feedback.textContent='Zatím tu nikdo další nemá Ústaváčka.';}
   form.onsubmit=e=>{e.preventDefault();mutateDoor({mode:'note',to:form.elements.to.value,text:form.elements.note.value});};
   form.querySelector('[data-invite]').onclick=()=>mutateDoor({mode:'invite',to:form.elements.to.value});
  }
  async function mutateDoor(body){
   if(doorBusy)return;
   doorBusy=true;
   try{const state=await request({action:'door',...body});if(!active()||!scene.isConnected)return;updateSocial(state.social);showDoor();if(body.mode==='note')door.querySelector('.r4-door-info').textContent='Vzkaz čeká u dveří.';}
   catch(err){if(door.open)door.querySelector('.r4-door-info').textContent=err.message;}
   finally{doorBusy=false;}
  }
  async function readDoor(){
   if(doorReading||doorBusy||!active()||!scene.isConnected||document.hidden)return;
   doorReading=true;
   try{const state=await request();if(doorBusy||!scene.isConnected)return;const changed=JSON.stringify(social)!==JSON.stringify(state.social);updateSocial(state.social);if(changed&&door.open&&!door.querySelector('textarea')?.value)showDoor();}
   catch{/* Existing local room stays usable. */}finally{doorReading=false;}
  }
  $('.r4-door-toggle').onclick=()=>{if(pending)return;if(tvOn)tv.close();ambientLoop=false;stopAuto();clearTimeout(autoTimer);showDoor();door.showModal();readDoor();};
  $('.r4-style').onclick=()=>{if(!pending)creator(pet);};
  duoButton.onclick=async()=>{
   if(!visitPet||pending||duo.open)return;
   if(tvOn)tv.close();
   ambientLoop=false;stopAuto();clearTimeout(autoTimer);
   const img=duo.querySelector('img'),link=duo.querySelector('a'),caption=duo.querySelector('p');
   const visit= social.visit.id;
   img.hidden=true;link.hidden=true;link.removeAttribute('href');
   caption.textContent='Ústaváčci se usazují na gauč…';
   duo.showModal();
   try{
    const current=await request();
    if(!duo.open||!scene.isConnected)return;
    updateSocial(current.social);
    if(current.social?.visit?.id!==visit)throw Error('Návštěva už skončila.');
    const {side,pet:other}=current.social.visit;
    const pair=side==='host'?[current.pet,other]:[other,current.pet];
    const png=await makePhoto(...pair);
    if(!duo.open||!scene.isConnected)return;
    img.src=png;await img.decode();
    if(!duo.open||!scene.isConnected)return;
    img.hidden=false;link.href=png;link.hidden=false;caption.textContent=pair.map(p=>p.name).join(' a ');
    if(!reducedMotion.matches)img.animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],{duration:280,easing:'ease-out'});
   }catch(error){if(duo.open)caption.textContent=error.message==='Návštěva už skončila.'?error.message:'Fotku se nepodařilo vytvořit. Zkus to znovu.';}
  };
  duo.addEventListener('close',()=>queueIdle());
  updateSocial(social);
  const doorTimer=setInterval(()=>{if(door.open||social?.outgoing||social?.visit)readDoor();},6500);
  door.addEventListener('close',()=>queueIdle());
  const sound=roomSound($('.r4-sound'));
  const picker=$('.r4-fridge-picker'),fridgeButton=$('.r4-fridge');
  let dismissPicker=null;
  function chooseFridge(){
   return new Promise(resolve=>{
    const burger=$('[data-choice="feed"]'),beverage=$('[data-choice="drink"]'),close=$('.r4-fridge-close');
    function place(){
     const box=fridgeButton.getBoundingClientRect(),area=scene.getBoundingClientRect();
     const k=box.width/220;
     for(const [button,x,y] of [[burger,137,196],[beverage,98,107],[close,186,25]]){
      button.style.left=(box.left-area.left + x*k)+'px';
      button.style.top=(box.top-area.top + y*k)+'px';
     }
    }
    const resize=new ResizeObserver(place);
    const onKey=event=>{if(event.key==='Escape'){event.preventDefault();finish(null);}};
    function finish(choice){
     if(!dismissPicker)return;
     dismissPicker=null;resize.disconnect();
     document.removeEventListener('keydown',onKey);
     picker.hidden=true;burger.onclick=beverage.onclick=close.onclick=null;
     if(picker.contains(document.activeElement)&&scene.isConnected)fridgeButton.focus({preventScroll:true});
     resolve(choice);
    }
    dismissPicker=()=>finish(null);
    burger.onclick=()=>finish(actions.fridge);
    beverage.onclick=()=>finish(drink);
    close.onclick=()=>finish(null);
    document.addEventListener('keydown',onKey);
    picker.hidden=false;place();resize.observe(scene);resize.observe(fridgeButton);
    if(!matchMedia('(pointer:coarse)').matches)burger.focus({preventScroll:true});
   });
  }
  $('.r4-self').onclick=()=>{
   if(tvOn)tv.close();
   ambientLoop=false;stopAuto();clearTimeout(autoTimer);
   if(!dialog.querySelector('.r4-selfie'))dialog.insertAdjacentHTML('beforeend',selfie(pet));
   dialog.showModal();
  };
  const display=()=>{
   for(const [key,n] of Object.entries(stats))$('[data-stat="'+key+'"]').textContent=Math.round(n)+' %';
  };
  function idle(){
   scene.dataset.action='';
   bubble.textContent=message(stats);
   model.innerHTML=character(pet,stats.food<30?'hungry':'');
  }
  const hobbies=[
   {id:'sweep',label:'Zametá'},
   {id:'play',label:'Hraje si'},
   {id:'sleep',label:'Zdříml si'}
  ];
  const autoNote=$('.r4-idle-note');
  function stopAuto(){
   if(autoController){autoController.abort();sound.stop();}
   return autoRun;
  }
  function queueIdle(delay=ambientLoop?5500:45000){
   clearTimeout(autoTimer);
   if(active()&&!document.hidden&&!pending&&!tvOn&&!autoRun&&!dialog.open&&!door.open&&!duo.open&&!reducedMotion.matches)
    autoTimer=setTimeout(startIdle,delay);
  }
  function startIdle(){
   if(!active()||document.hidden||pending||tvOn||autoRun||dialog.open||door.open||duo.open||reducedMotion.matches)return;
   ambientLoop=true;
   const hobby=hobbies[autoIndex];autoIndex=(autoIndex+1)%hobbies.length;
   const controller=new AbortController();autoController=controller;
   scene.dataset.auto=hobby.id;
   autoNote.textContent=hobby.label;autoNote.hidden=false;
   const ambientCue=name=>sound.cue(name,.85);
   autoRun=perform(scene,pet,hobby,()=>active()&&!document.hidden&&!controller.signal.aborted,ambientCue,async()=>{})
    .catch(()=>{/* Decorative only; never interrupt controls or persistence. */})
    .finally(()=>{
     autoRun=null;autoController=null;
     delete scene.dataset.auto;autoNote.hidden=true;
     if(active())idle();
     queueIdle();
    });
  }
  function onIdleInput(event){
   if(ambientLoop)return;
   if(event.type==='pointermove'){
    const now=performance.now();
    if(now-lastMove<350)return;
    lastMove=now;
   }
   queueIdle();
  }
  function onVisibilityIdle(){
   if(document.hidden){ambientLoop=false;clearTimeout(autoTimer);stopAuto();}
   else queueIdle();
  }
  function onMotionPreference(){
   if(reducedMotion.matches){ambientLoop=false;stopAuto();}
   queueIdle();
  }
  for(const name of ['pointerdown','pointermove','keydown'])document.addEventListener(name,onIdleInput,{passive:true,capture:true});
  document.addEventListener('visibilitychange',onVisibilityIdle);
  reducedMotion.addEventListener('change',onMotionPreference);
  dialog.addEventListener('close',()=>queueIdle());
  display();idle();queueIdle();
  scene.addEventListener('pointerdown',event=>{if(event.isTrusted)sound.unlock();},{passive:true});
  const interact=async event=>{
   const button=event.target.closest('button[data-slot]');
   if(!button||pending||tvOpening)return;
   const slot=button.dataset.slot,action=slot==='fridge'?{id:'fridge'}:actions[slot];
   if(!action)return;
   if(tvOn)tv.close();
   sound.unlock();
   ambientLoop=false;
   const stopped=stopAuto();
   pending=true;clearTimeout(autoTimer);clearTimeout(reset);$('.r4-self').disabled=true;
   try{
    if(stopped)await stopped;
    if(!active())return;
    const selected=await perform(scene,pet,action,active,sound.cue,async chosen=>{
     if(!chosen.stat)return;
     const next=await request({action:chosen.id});
     if(!active())return;
     stats=next.stats;display();
     const value=$('[data-stat="'+chosen.stat+'"]');
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      value.animate([{color:'#94ffd5',textShadow:'0 0 9px #57ffb6'},{color:'#f0d7ff'}],{duration:1400});
    },chooseFridge);
    idle();
    if(selected){bubble.textContent=selected.line;reset=setTimeout(idle,1800);}
   }catch{if(active()){idle();bubble.textContent='To se nepovedlo. Zkus to znovu.';}}
   finally{pending=false;if(scene.isConnected)$('.r4-self').disabled=false;queueIdle();}
  };
  scene.onclick=interact;
  $(".r4-tv-arcade").onclick=()=>interact({target:scene.querySelector(".r4-console")});
  // No background process needed. Reconcile elapsed time after returning to an idle tab.
  let reading=false;
  async function refresh(){
   if(reading||pending||autoRun||scene.dataset.action||!active()||document.hidden)return;
   const version=stats;
   reading=true;
   try{const updated=await request();if(active()&&!pending&&!autoRun&&stats===version&&updated.pet){stats=updated.stats;updateSocial(updated.social);display();idle();}}
   catch{if(active()&&!pending)bubble.textContent='Stav se nepodařilo obnovit.';}
   finally{reading=false;}
  }
  const timer=setInterval(refresh,60000);
  document.addEventListener('visibilitychange',refresh);
  const observer=new MutationObserver(()=>{
   if(!scene.isConnected||!active()){
    dismissPicker?.();stopAuto();clearTimeout(autoTimer);sound.dispose();clearTimeout(reset);clearInterval(timer);clearInterval(doorTimer);clearInterval(lightTimer);tv.dispose();observer.disconnect();
    for(const name of ['pointerdown','pointermove','keydown'])document.removeEventListener(name,onIdleInput,true);
    document.removeEventListener('visibilitychange',onVisibilityIdle);
    reducedMotion.removeEventListener('change',onMotionPreference);
    document.removeEventListener('visibilitychange',refresh);
   }
  });
  observer.observe(root,{childList:true});
  observer.observe(root.parentNode,{childList:true,attributes:true,attributeFilter:['hidden']});
 }
}
