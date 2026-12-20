// Project-generated sounds and CC0 foley recordings; see ROOM404-AUDIO.md.
const key='ubd.room404.sound';
const effects=['step-soft-a','step-soft-b','seal','burger-bite','drink-sip','shut','cushion','snore','click','arcade-ready','arcade-hit','arcade-win','sweep-soft-a','sweep-soft-b','pet-mmm','pet-ah','pet-yawn'];

export function roomSound(button){
 let enabled=true,context,output,playing,disposed=false;
 try{enabled=localStorage.getItem(key)!=='off';}catch{}
 const buffers=new Map(),loading=new Set();
 function render(){
  button.setAttribute('aria-pressed',String(enabled));
  button.title=enabled?'Vypnout zvuk':'Zapnout zvuk';
  button.querySelector('span').textContent=enabled?'Zvuk zap':'Zvuk vyp';
 }
 async function load(name){
  if(loading.has(name)||buffers.has(name))return;
  loading.add(name);
  try{
   const response=await fetch(new URL('./room404-sfx/'+name+'.wav',import.meta.url),{mode:'same-origin'});
   if(!response.ok||disposed)return;
   const data=await response.arrayBuffer();
   if(!disposed)buffers.set(name,await context.decodeAudioData(data));
  }catch{
   // A missing sample is silent. Retry on the next gesture, never play a late cue.
  }finally{loading.delete(name);}
 }
 // Called synchronously in the button's activation handler, before any await.
 function unlock(){
  if(!enabled||disposed)return;
  try{
   if(!context){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    context=new Audio({latencyHint:'interactive'});
    output=context.createGain();
    output.connect(context.destination);
   }
   if(context.state!=='running')context.resume().catch(()=>{});
   output.gain.value=1;
   effects.forEach(load);
  }catch{/* Audio is optional. */}
 }
 function stop(){
  if(!playing)return;
  try{playing.stop();playing.disconnect();}catch{}
  playing=null;
 }
 function cue(name,volume=1){
  if(!enabled||disposed||document.hidden||context?.state!=='running'||!buffers.has(name))return;
  try{
   stop();
   const source=context.createBufferSource();
   source.buffer=buffers.get(name);
   const gain=context.createGain();
   gain.gain.value=volume*((name==='seal'||name==='shut') ? .52 : 1);
   source.connect(gain);gain.connect(output);
   source.onended=()=>{
    source.disconnect();gain.disconnect();
    if(playing===source)playing=null;
   };
   source.start();
   playing=source;
  }catch{/* Never interrupt an action or save. */}
 }
 button.onclick=()=>{
  enabled=!enabled;
  if(enabled)unlock();
  else{
   stop();
   if(output)output.gain.value=0;
  }
  render();
  try{localStorage.setItem(key,enabled?'on':'off');}catch{}
 };
 render();
 const onVisibility=()=>{if(document.hidden)stop();};
 document.addEventListener('visibilitychange',onVisibility);
 function dispose(){
  disposed=true;
  document.removeEventListener('visibilitychange',onVisibility);
  stop();
  context?.close().catch(()=>{});
 }
 return {unlock,cue,stop,dispose};
}
