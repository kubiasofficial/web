import {spawn,execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createPreview,web} from './club-preview-server.mjs';
const flowOnly=process.argv.includes('--collector-flow');
const release=!flowOnly&&!process.argv.includes('--widgets');
const preview=await createPreview({authFlow:true,release,fixtures:!release&&!flowOnly,discordWidgets:!release}),qa=path.join(web,'.qa');fs.mkdirSync(qa,{recursive:true});
const port=9800+process.pid%1000,errors=[],external=[];
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--no-first-run','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-allow-origins=*','--remote-debugging-port='+port,'--user-data-dir='+path.join(qa,'chrome-'+Date.now()),'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let onFrame=null;let ws,id=0;const pending=new Map();
try{
 let tabs;for(let i=0;i<60;i++){try{tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await sleep(150);}
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
 ws.onmessage=event=>{const message=JSON.parse(event.data);if(message.id){const p=pending.get(message.id);pending.delete(message.id);message.error?p.reject(Error(JSON.stringify(message.error))):p.resolve(message.result);}else if(message.method==='Page.screencastFrame'){onFrame?.(message.params);send('Page.screencastFrameAck',{sessionId:message.params.sessionId}).catch(()=>{});}else if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.exception?.description||message.params.exceptionDetails.text);else if(message.method==='Fetch.requestPaused'){const p=message.params,url=new URL(p.request.url);if(url.hostname==='localhost'||url.protocol==='data:')send('Fetch.continueRequest',{requestId:p.requestId}).catch(e=>{if(!e.message.includes('Invalid InterceptionId'))errors.push(e.message);});else if(url.hostname==='cdn.discordapp.com'&&url.pathname.startsWith('/embed/avatars/')){const manifest=JSON.parse(fs.readFileSync(path.join(web,'dist/media-manifest.json'),'utf8')),bytes=fs.readFileSync(path.join(web,'dist',manifest['icon-nathaniel.png'][0].url));send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'image/webp'},{name:'Cache-Control',value:'no-store'}],body:bytes.toString('base64')});}else{external.push(p.request.url);send('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'}).catch(e=>{if(!e.message.includes('Invalid InterceptionId'))errors.push(e.message);});}}};
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const wait=async(expression,label)=>{for(let i=0;i<80;i++){if(await evaluate(expression)){console.log('PASS '+label);return;}await sleep(125);}console.log(await evaluate('({title:document.title,ready,renderer:document.querySelector(".club-hologram")?.dataset.renderer})'));throw Error(label);};
 const size=async(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<701});
 const navigate=async(suffix='')=>{if(suffix.startsWith('#')){await evaluate('location.hash='+JSON.stringify(suffix));await sleep(250);return;}const origin=await evaluate('performance.timeOrigin');await send('Page.navigate',{url:preview.url+'/'+suffix});await wait('performance.timeOrigin!=='+origin+'&&typeof ready!=="undefined"&&ready','Local session response');};
 const screenshot=async name=>{await evaluate('document.fonts.ready');const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(qa,name+'.png'),Buffer.from(r.data,'base64'));};
 const visible=selector=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.top>=0&&r.bottom<=innerHeight&&s.visibility==='visible'&&Number(s.opacity)>0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest(${JSON.stringify(selector)})===e})()`);
 const click=async selector=>{const p=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Fetch.enable',{patterns:[{urlPattern:'*'}]});

 await size(1440,1000);
 const session=async token=>{await send('Network.clearBrowserCookies');await send('Network.setCookie',{url:preview.url,name:'__Host-ubd_session',value:token,path:'/',secure:true,httpOnly:true,sameSite:'Lax'});await navigate();};
 if(flowOnly){
  const {verifyFlow}=await import('./verify-collector-flow.mjs');
  await verifyFlow({preview,session,evaluate,wait,screenshot});
  assert.deepEqual(errors,[]);assert.deepEqual(preview.errors,[]);assert.ok(!external.some(u=>u.includes('workers.dev')));
 }else{
 const status=async path=>evaluate('fetch('+JSON.stringify(path)+',{cache:"no-store"}).then(r=>r.status)');
 const checkReleaseHome=async(own,other)=>{
  await wait('!!document.querySelector(".ubd-home-hero")&&!document.querySelector("#portal").hidden','Release home '+own);
  assert.deepEqual(await evaluate('[...document.querySelectorAll(".ubd-home-footer a")].map(a=>a.hash)'),['#redm','#atelier']);
  assert.equal(await evaluate('document.querySelectorAll(".ubd-voices .ubd-empty,.ubd-master .ubd-empty,.ubd-photo-grid .ubd-empty").length'),3);
  assert.equal(await evaluate('document.querySelectorAll(".ubd-master b,.ubd-home-cards img,.ubd-photo-grid a,.ubd-photo-grid img,.ubd-voice-row").length'),0);
  assert.equal(await evaluate('identity.owned.join(",")'),own);
  assert.equal(await status('/api/ubd/archive/lore/'+own),200);
  for(const path of ['/archive/lore/','/archive/download/','/editor/','/journal/entries/']){
   assert.equal(await status('/api/ubd'+path+other),403,'Denied '+path+other);
  }
  console.log('PASS '+own+' can read own lore and cannot access '+other+' lore, export, editor or journal');
 };
 let direct;
 await session(preview.token);
 if(release)await checkReleaseHome('nathaniel','vincent');
 else{
 await wait('!!document.querySelector(".ubd-home-hero")&&document.querySelectorAll(".ubd-photo-grid img").length===3','Home with authorized gallery');
 await wait('!!document.querySelector(".ubd-master-avatar")&&document.querySelectorAll(".ubd-voice-members span").length===4','Voice members and Text Master');
 await wait('[...document.querySelectorAll(".ubd-photo-grid img")].every(i=>i.naturalWidth>0)','Private photo bytes loaded');
 }
 assert.equal(await evaluate('document.querySelector(".user-identity").tagName'),'BUTTON');
 assert.equal(await evaluate('document.documentElement.hasAttribute("data-personal-pointer")'),false);
 await click('.user-trigger-portrait img');
 assert.equal(await evaluate('document.querySelector("#user-navigation").hidden'),true,'Old menu stays hidden');
 assert.ok(await visible('#ubd-logout'),'Avatar opens logout');
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
 assert.equal(await evaluate('document.querySelector("#ubd-logout").hidden'),true);
 await wait('!!document.querySelector(".ubd-home-emblem canvas")','3D emblem');
 await evaluate('SeasonAtmosphere.configure("winter",80)');await sleep(100);
 assert.equal(await evaluate('SeasonAtmosphere.stats.mode'),'off','Winter snowfall is disabled');assert.equal(await evaluate('SeasonAtmosphere.stats.particles'),0);assert.equal(await evaluate('SeasonAtmosphere.stats.running'),false);
 await click('.ubd-bell');await wait('document.querySelector(".notification-dialog").open','Bell still opens notification settings');await evaluate('document.querySelector(".notification-dialog .dialog-close").click()');
 const captureHome=async device=>{
  if(!release){
   await wait('document.querySelectorAll(".ubd-voice-row").length===2&&document.querySelectorAll(".ubd-photo-grid img").length===3','Two channels and three photos');
   await evaluate('Promise.all([...document.querySelectorAll(".ubd-home img")].map(img=>{img.loading="eager";return img.decode()}))');
   assert.ok(await evaluate('document.querySelector("aside[role=note]").textContent.includes("DEMO")'));
   assert.ok(await evaluate('[...document.querySelectorAll(".ubd-photo-grid time")].every((t,i,all)=>!i||t.dateTime<all[i-1].dateTime)'));
  }
  await sleep(350);
  const clip=await evaluate('({x:0,y:0,width:innerWidth,height:Math.max(innerHeight,document.documentElement.scrollHeight),scale:1})');
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});
  fs.writeFileSync(path.join(qa,'ubd-home-'+(release?'empty-':'demo-')+device+'.png'),Buffer.from(shot.data,'base64'));
 };
 assert.ok(await evaluate('document.querySelectorAll(".ubd-card")[0].getBoundingClientRect().top===document.querySelectorAll(".ubd-card")[1].getBoundingClientRect().top'));
 await captureHome('desktop');
 assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Desktop no overflow');
 assert.equal(await evaluate('!!document.querySelector(".ubd-home-hero").textContent.match(/428/)'),false);
 if(!release){
 direct=await evaluate('document.querySelector(".ubd-photo-grid a").getAttribute("href")');
 assert.equal(await status(direct),200);
 assert.ok(await evaluate('document.querySelector(".ubd-master p").textContent.startsWith("Od ")&&!document.querySelector(".ubd-home-cards").textContent.includes("7 dní")'));
 }
 await click('.ubd-menu-button');await wait('!document.querySelector(".ubd-menu").hidden','Holographic menu opens');
 await sleep(650);if(!release)await screenshot('ubd-menu-desktop');
 assert.equal(await evaluate('document.querySelectorAll(".ubd-menu a").length'),3);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});assert.equal(await evaluate('document.activeElement.hash'),'#redm','Keyboard moves focus to RedM');
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});
 assert.equal(await evaluate('document.activeElement===document.querySelector(".ubd-menu-button")'),true);
 await click('.ubd-menu-button');await click('.ubd-menu a[href="#redm"]');
 await wait('!document.querySelector("#profile").hidden&&!!document.querySelector(".ubd-redm-shell")','Authorized own RedM archive');
 assert.equal(await evaluate('activePerson'),'nathaniel');assert.equal(await evaluate('document.querySelectorAll(".ubd-ring-slot").length'),7);
 assert.equal(await evaluate('document.querySelector(".ubd-lore-text").innerHTML===blocks(people[activePerson].chapters[0].text)'),true,'Lore text is unchanged');
 await screenshot('ubd-redm-desktop');const before=await evaluate('document.querySelector(".ubd-chapter-ring").getBoundingClientRect().top');await evaluate('document.querySelector(".ubd-lore-reader").scrollTop=150');assert.equal(await evaluate('document.querySelector(".ubd-chapter-ring").getBoundingClientRect().top'),before);assert.ok(await evaluate('document.querySelector(".ubd-lore-reader").scrollTop>0'),'Long lore scrolls without losing chapter selection');
 await evaluate('document.querySelector("#ubd-chapter-1").click()');await sleep(600);
 assert.equal(await evaluate('document.querySelector("#ubd-chapter-1").getAttribute("aria-selected")'),'true');
 
 assert.equal(await evaluate('document.querySelector(".ubd-lore-text").innerHTML===blocks(people[activePerson].chapters[1].text)'),true);
 await evaluate('document.querySelector(".ubd-original-toggle").click()');assert.equal(await evaluate('document.querySelector("#profile").classList.contains("ubd-show-original")'),true);await evaluate('document.querySelector(".ubd-original-toggle").click()');
 await navigate('#katie');await wait('document.querySelector(".archive-denial").open','Unshared archive denied even for web owner');assert.equal(await evaluate('!!document.querySelector(".ubd-redm-shell")'),false);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await size(390,844);await navigate();if(release)await checkReleaseHome('nathaniel','vincent');else await wait('document.querySelectorAll(".ubd-photo-grid img").length===3','Mobile Home');assert.ok(await visible('.ubd-bell'),'Mobile bell visible');await captureHome('mobile');
 assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Mobile Home no overflow');assert.equal(await evaluate('getComputedStyle(document.querySelector(".user-identity>span:last-child")).display'), 'block');
 if(!release){const rect=await evaluate('(()=>{const e=[...document.querySelectorAll(".ubd-card")].map(e=>e.getBoundingClientRect());return {first:e[0].bottom,second:e[1].top}})()');assert.ok(rect.second>rect.first,'Mobile cards stack');}
 await click('.ubd-menu-button');if(!release)await screenshot('ubd-menu-mobile');await click('.ubd-menu a[href="#redm"]');await wait('!!document.querySelector(".ubd-redm-shell")','Mobile own RedM');await screenshot('ubd-redm-mobile');const full=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:390,height:2300,scale:1}});fs.writeFileSync(path.join(qa,'ubd-redm-mobile-reading.png'),Buffer.from(full.data,'base64'));
 assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Mobile RedM no overflow');
 const layout=await evaluate('(()=>{const c=document.querySelector(".ubd-character").getBoundingClientRect(),r=document.querySelector(".ubd-chapter-ring").getBoundingClientRect(),t=document.querySelector(".ubd-lore-reader").getBoundingClientRect();return{c:c.bottom,r:r.top,rb:r.bottom,t:t.top}})()');assert.ok(layout.c<=layout.r&&layout.rb<=layout.t,'Mobile portrait then ring then readable lore');
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".ubd-character>img")).animationName'),'none');
 await session(preview.otherToken);
 if(release)await checkReleaseHome('vincent','nathaniel');
 else{
 await wait('document.querySelector(".ubd-photo-grid").textContent.length>5','Second account Home');
 assert.equal(await evaluate('document.querySelectorAll(".ubd-photo-grid img").length'),0,'Hidden Discord photos never appear');
 await wait('document.querySelector(".ubd-photo-grid").textContent.includes("nemáš přístup")','Missing photo permissions shown');
 assert.equal(await status('/api/ubd/club/photos'),403);assert.equal(await status(direct),403);
 }
 await navigate('#redm');await wait('activePerson==="vincent"&&!!document.querySelector(".ubd-redm-shell")','Second account owns Vincent');
 await navigate('#nathaniel');await wait('document.querySelector(".archive-denial").open','Second account cannot read Nathaniel');
 assert.equal(await evaluate('!!document.querySelector(".ubd-redm-shell")'),false);
 if(release){
  await navigate();
  await wait('!!document.querySelector(".ubd-home-footer")','Mobile Home after reload');
  assert.equal(await evaluate('!!document.querySelector(".ubd-home-emblem canvas")'),false,'Reduced motion uses a static badge');
  await click('.user-identity>span:last-child');
  assert.ok(await visible('#ubd-logout'),'Nick opens logout');
  await click('#ubd-logout');
  await wait('!identity&&!document.querySelector("#selection").hidden','Logout returns to entry');
  assert.ok(preview.requests.includes('/api/ubd/auth/logout'));
  assert.equal(preview.sql.prepare('SELECT count(*) n FROM archive_sessions WHERE user_id=?').get(preview.other).n,0,'Session revoked in local Worker');
  assert.ok(!(await send('Network.getCookies',{urls:[preview.url]})).cookies.some(c=>c.name==='__Host-ubd_session'));
  await navigate();
  assert.equal(await evaluate('identity'),null,'Session stays closed on reload');
  assert.deepEqual(preview.requests.filter(p=>p.startsWith('/api/ubd/club/')),[]);
  assert.equal(preview.sql.prepare("SELECT count(*) n FROM sqlite_master WHERE name LIKE 'clubhouse_%'").get().n,0);
  assert.equal(preview.controls.discordRequests.length,0);
  console.log('PASS existing Worker, no Discord widget requests or new tables');
 }else{
 preview.controls.discordDown=true;
 await session(preview.token);
 await wait('document.querySelector(".ubd-photo-grid")?.textContent.includes("nejsou dostupné")&&document.querySelector(".ubd-master")?.textContent.includes("nejsou dostupná")&&!document.querySelector(".ubd-voice-row,.ubd-photo-grid img,.ubd-master-avatar")','Discord offline, no stale identities or images');
 assert.equal(await status(direct),503);
 preview.controls.discordDown=false;preview.controls.photoMessages.length=0;
 preview.sql.exec("DELETE FROM clubhouse_messages");
 preview.sql.prepare("UPDATE clubhouse_state SET state=? WHERE key='voice'").run(JSON.stringify({channels:[]}));
 await navigate();
 await wait('document.querySelector(".ubd-photo-grid")?.textContent.includes("žádné dostupné")&&document.querySelector(".ubd-master")?.textContent.includes("Od ")&&document.querySelector(".ubd-voices")?.textContent.includes("nikdo")','Empty gallery, voice and partial Text Master with start time');
 preview.sql.exec("UPDATE clubhouse_state SET updated_at=updated_at-604800 WHERE key='started'");
 await navigate();
 await wait('document.querySelector(".ubd-master")?.textContent.includes("7 dní tu nikdo")','Full week with no messages');
 }
 await send('Emulation.setEmulatedMedia',{features:[]});
 assert.deepEqual(errors,[]);assert.deepEqual(preview.errors,[]);assert.ok(!external.some(u=>u.includes('workers.dev')));
 console.log('CLUBHOUSE VERIFIED: PC/mobile, menu keyboard/Escape/focus, real authorized lore, two-account isolation, reduced motion, no live backend.');
 }
}finally{ws?.close();chrome.kill();preview.close();}
