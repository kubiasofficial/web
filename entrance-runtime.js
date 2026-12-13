// Guest-only rendering. Both links are ordinary anchors to the existing login route.
const ClubEntrance=(()=>{
 const scene=document.querySelector('.club-entrance'),target=scene?.querySelector('.club-hologram');if(!scene||!target)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),markerKey='ubd-login-animation',inertBefore=new Map();let renderer=null,renderTarget=null,pending=false,generation=0,retry=0,module=null,returnStage=null,returnTarget=null,returnState='idle',finishTimer=0,animations=[],guard=null;
 const initialResult=new URLSearchParams(location.search).get('login');
 let attempt=null;try{attempt=JSON.parse(sessionStorage.getItem(markerKey));sessionStorage.removeItem(markerKey);}catch{}
 const navigation=performance.getEntriesByType('navigation')[0]?.type;
 const fresh=attempt&&Number.isFinite(attempt.at)&&Date.now()-attempt.at>=0&&Date.now()-attempt.at<600000&&navigation!=='reload'&&navigation!=='back_forward';
 const active=()=>!document.hidden&&(!!returnStage||!scene.hidden&&!document.body.classList.contains('signed-in'));
 function release(){generation++;renderer?.dispose();renderer=null;if(renderTarget)renderTarget.dataset.renderer='static';renderTarget=null;}
 function mark(event){if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;try{sessionStorage.setItem(markerKey,JSON.stringify({at:Date.now()}));}catch{}}
 scene.querySelectorAll('a[href="/api/ubd/auth/login"]').forEach(link=>link.addEventListener('click',mark));
 function cleanReturn(){clearTimeout(finishTimer);for(const animation of animations)animation.cancel();animations=[];release();guard?.disconnect();guard=null;for(const[node,inert]of inertBefore)node.inert=inert;inertBefore.clear();returnStage?.remove();returnStage=null;returnTarget=null;document.body.classList.remove('club-return-active');}
 function finish(){if(!returnStage)return;returnState='done';cleanReturn();if(!document.hidden){document.querySelector('.user-trigger')?.focus({preventScroll:true});}sync();}
 function begin(){
  returnState='verifying';returnStage=scene.cloneNode(true);returnStage.id='club-login-return';returnStage.classList.add('club-return-stage');returnStage.hidden=false;returnStage.dataset.phase='verifying';
  for(const node of returnStage.querySelectorAll('[id]'))node.id='return-'+node.id;
  returnStage.setAttribute('role','dialog');returnStage.setAttribute('aria-modal','true');returnStage.setAttribute('aria-labelledby','return-entrance-title');for(const node of returnStage.querySelectorAll('[fill]'))node.setAttribute('fill',node.getAttribute('fill').replace('url(#club-violet)','url(#return-club-violet)'));
  returnTarget=returnStage.querySelector('.club-hologram');returnTarget.removeAttribute('href');returnTarget.removeAttribute('aria-label');returnTarget.setAttribute('aria-hidden','true');returnTarget.querySelector('.club-renderer').replaceChildren();
  returnStage.querySelector('.club-enter').remove();const caption=returnStage.querySelector('.club-caption');caption.className='club-return-status';caption.setAttribute('role','status');caption.setAttribute('aria-live','polite');caption.textContent='Načítám…';
  const person=document.createElement('div');person.className='club-return-person';person.hidden=true;person.innerHTML='<img class="club-return-avatar" alt=""><span class="club-return-avatar-fallback" hidden></span>';returnTarget.append(person);
  const skip=document.createElement('button');skip.className='club-return-continue';skip.type='button';skip.hidden=true;skip.textContent='Pokračovat ↗';skip.onclick=finish;caption.after(skip);
  document.body.append(returnStage);document.body.classList.add('club-return-active');
  const protect=()=>{for(const node of document.body.children)if(node!==returnStage&&!inertBefore.has(node)){inertBefore.set(node,node.inert);node.inert=true;}};protect();guard=new MutationObserver(protect);guard.observe(document.body,{childList:true});
 }
 function loginError(result){
  if(result!=='cancelled'&&result!=='failed')return false;
  if(returnStage)cleanReturn();returnState='error';scene.dataset.loginError='true';const caption=scene.querySelector('.club-caption');caption.setAttribute('role','status');caption.textContent=result==='cancelled'?'Přihlášení bylo zrušeno. Můžeš to zkusit znovu.':'Přihlášení se nepodařilo. Zkus to prosím znovu.';
  scene.querySelector('.club-enter').firstChild.textContent='Zkusit znovu přes Discord ';queueMicrotask(sync);return true;
 }
 function verified(account){
  if(returnState!=='verifying'||!returnStage)return;
  if(!account?.authenticated){loginError('failed');return;}
  if(account.restricted){finish();return;}
  returnState='verified';returnStage.dataset.phase='verified';renderer?.hideLogo?.();
  const person=returnStage.querySelector('.club-return-person'),avatar=person.querySelector('img'),fallback=person.querySelector('span'),name=String(account.user.name||'');
  // Identity is used only here, after the existing session endpoint has authenticated it.
  avatar.alt='Discord profilová fotka: '+name;avatar.referrerPolicy='no-referrer';fallback.textContent=Array.from(name.trim())[0]||'✦';avatar.onerror=()=>{avatar.hidden=true;fallback.hidden=false;};avatar.src=account.user.avatar;person.hidden=false;
  returnStage.querySelector('.club-return-status').textContent='Vítej, '+name;returnStage.querySelector('.club-return-continue').hidden=false;
  if(reduced.matches){finishTimer=setTimeout(finish,700);return;}
  const appear=person.animate([{opacity:0,transform:'translate(-50%,-46%) scale(.94)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:700,easing:'ease-out'});animations.push(appear);
  appear.finished.then(()=>{
   if(returnState!=='verified'||!returnStage)return;
   const leave=returnStage.animate([{opacity:1},{opacity:0}],{duration:400,easing:'ease-in',fill:'forwards'});animations.push(leave);leave.finished.then(finish).catch(()=>{});
  }).catch(()=>{});
 }
 function failed(){if(returnState!=='verifying')return false;loginError('failed');return true;}
 async function sync(){
  clearTimeout(retry);scene.classList.toggle('club-paused',!active());returnStage?.classList.toggle('club-paused',!active());
  if(active()&&!returnStage)document.title='Ústav bez dozoru · Vstup do klubovny';
  if(!active()||reduced.matches){release();return;}
  if(!returnStage&&(typeof ready==='undefined'||!ready)){retry=setTimeout(sync,150);return;}
  if(renderer||pending||!returnStage&&identity)return;
  pending=true;const version=++generation,chosen=returnTarget||target;
  try{
   module??=await import('./'+scene.dataset.hologramModule);
   if(version!==generation||!active()||reduced.matches)return;
   renderTarget=chosen;renderer=module.mountHologram(chosen,{returning:!!returnStage,hideLogo:returnState==='verified'});chosen.dataset.renderer=renderer?'webgl':'static';
  }catch{chosen.dataset.renderer='static';}
  finally{pending=false;if(version!==generation&&active()&&!reduced.matches)queueMicrotask(sync);}
 }
 new MutationObserver(sync).observe(scene,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&returnState==='verified')finish();else sync();});window.addEventListener('pageshow',sync);window.addEventListener('hashchange',sync);reduced.addEventListener('change',()=>{if(returnState==='verified')finish();else sync();});
 if(initialResult==='failed'||initialResult==='cancelled')loginError(initialResult);else if(fresh)begin();
 queueMicrotask(sync);return{sync,verified,failed,loginError,get state(){return returnState;},get renderer(){return (returnTarget||target).dataset.renderer||'static';}};
})();
