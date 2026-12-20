
export const programs=[
 {id:'6QTieSQeNvE',name:'Pelíšky',start:80},
 {id:'RjDxCj5TnqM',name:'Nejkrásnější hádanka',start:0}
];
const tz=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'});
export function roomTime(now=new Date()){
 const parts=Object.fromEntries(tz.formatToParts(now).map(({type,value})=>[type,Number(value)]));
 return {light:parts.hour>=7&&parts.hour<16?'day':'night',festive:parts.month===12&&parts.day>=20||parts.month===1&&parts.day<=6};
}
let loading;
function youtube(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(loading)return loading;
 loading=new Promise((resolve,reject)=>{
  const prior=window.onYouTubeIframeAPIReady;
  const script=document.createElement('script');
  let timer;
  function clear(){clearTimeout(timer);window.removeEventListener('securitypolicyviolation',blocked);}
  function fail(){clear();script.remove();if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=prior;reject(Error('Přehrávač se nepodařilo načíst.'));}
  function blocked(e){if(e.blockedURI?.startsWith('https://www.youtube.com'))fail();}
  function ready(){clear();try{prior?.();}finally{resolve(window.YT);}}
  window.onYouTubeIframeAPIReady=ready;window.addEventListener('securitypolicyviolation',blocked);
  script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=fail;
  timer=setTimeout(fail,7500);document.head.append(script);
 }).catch(e=>{loading=null;throw e;});
 return loading;
}
export function attachTV(panel,{closed=()=>{}, changed=()=>{}}={}){
 let player,ticket=0,volume=55,watchdog;
 const remote=panel.querySelector('.r4-tv-remote'),view=panel.querySelector('.r4-tv-screen'),
 status=panel.querySelector('[role=status]'),play=panel.querySelector('.r4-tv-toggle'),
 level=panel.querySelector('[type=range]'),external=panel.querySelector('a');
 try{const saved=localStorage.getItem('ubd.room404.tv.volume');if(saved!==null)volume=Math.max(0,Math.min(100,Number(saved)||0));}catch{}
 level.value=volume;
 function reset(){
  clearTimeout(watchdog);
  try{player?.destroy();}catch{}
  player=null;play.disabled=true;play.textContent='Přehrát';
  view.hidden=true;view.replaceChildren();
 }
 function close(){
  ++ticket;reset();panel.hidden=true;external.hidden=true;closed();
 }
 async function pick(index){
  if(panel.hidden||!programs[index])return;
  const request=++ticket,p=programs[index];reset();changed();
  remote.querySelectorAll('[data-program]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
  external.href='https://www.youtube.com/watch?v='+p.id+(p.start?'&t='+p.start+'s':'');external.hidden=false;
  status.textContent='Načítám '+p.name+'…';
  try{
   const YT=await youtube();
   if(request!==ticket||panel.hidden)return;
   view.hidden=false;
   const mount=document.createElement('div');view.append(mount);
   const fail=()=>{
    if(request!==ticket)return;
    ++ticket;reset();status.textContent='Tenhle pořad tu teď nejde přehrát. Zkus ho otevřít na YouTube.';
   };
   watchdog=setTimeout(fail,12500);
   player=new YT.Player(mount,{host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',videoId:p.id,playerVars:{autoplay:1,playsinline:1,start:p.start,rel:0,origin:location.origin},events:{
    onReady(e){
     if(request!==ticket)return;
     clearTimeout(watchdog);e.target.setVolume(volume);play.disabled=false;status.textContent=p.name+' · pokud se nespustí, stiskni Přehrát.';
    },
    onAutoplayBlocked(){if(request===ticket)status.textContent=p.name+' · stiskni Přehrát.';},
    onStateChange(e){
     if(request!==ticket)return;
     if(e.data===1){play.textContent='Pauza';status.textContent=p.name;}
     else if(e.data===2){play.textContent='Pokračovat';status.textContent=p.name+' · pozastaveno';}
     else if(e.data===0){play.textContent='Přehrát znovu';status.textContent=p.name+' · konec pořadu';}
    },
    onError:fail
   }});
  }catch{if(request===ticket){reset();status.textContent='Přehrávač není dostupný. Zkus otevřít pořad na YouTube.';}}
 }
 remote.querySelectorAll('[data-program]').forEach(button=>button.onclick=()=>pick(Number(button.dataset.program)));
 play.onclick=()=>{try{if(player?.getPlayerState()===1)player.pauseVideo();else player?.playVideo();}catch{}};
 level.oninput=()=>{volume=Number(level.value);player?.setVolume?.(volume);try{localStorage.setItem('ubd.room404.tv.volume',String(volume));}catch{}};
 panel.querySelector('.r4-tv-off').onclick=close;
 function open(){
  if(!panel.hidden)return;
  panel.hidden=false;status.textContent='Vyber jeden ze dvou pořadů.';
  remote.querySelectorAll('[data-program]').forEach(el=>el.setAttribute('aria-pressed','false'));
  panel.scrollIntoView({block:'nearest'});remote.querySelector('[data-program]').focus({preventScroll:true});
 }
 return {open,close,dispose(){++ticket;reset();}};
}
