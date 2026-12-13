import {spawn,execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createPreview,web} from './club-preview-server.mjs';
const preview=await createPreview({release:true}),qa=path.join(web,'.qa');fs.mkdirSync(qa,{recursive:true});
const port=9800+process.pid%1000,errors=[],external=[];
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--no-first-run','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-allow-origins=*','--remote-debugging-port='+port,'--user-data-dir='+path.join(qa,'chrome-'+Date.now()),'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws,id=0;const pending=new Map();
try{
 let tabs;for(let i=0;i<60;i++){try{tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await sleep(150);}
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
 ws.onmessage=event=>{const message=JSON.parse(event.data);if(message.id){const p=pending.get(message.id);pending.delete(message.id);message.error?p.reject(Error(JSON.stringify(message.error))):p.resolve(message.result);}else if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.exception?.description||message.params.exceptionDetails.text);else if(message.method==='Fetch.requestPaused'){const p=message.params,url=new URL(p.request.url);if(url.hostname==='localhost'||url.protocol==='data:')send('Fetch.continueRequest',{requestId:p.requestId}).catch(e=>{if(!e.message.includes('Invalid InterceptionId'))errors.push(e.message);});else{external.push(p.request.url);send('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'}).catch(e=>{if(!e.message.includes('Invalid InterceptionId'))errors.push(e.message);});}}};
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const wait=async(expression,label)=>{for(let i=0;i<80;i++){if(await evaluate(expression)){console.log('PASS '+label);return;}await sleep(125);}console.log(await evaluate('({title:document.title,ready,renderer:document.querySelector(".club-hologram")?.dataset.renderer})'));throw Error(label);};
 const size=async(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<701});
 const navigate=async(suffix='')=>{const origin=await evaluate('performance.timeOrigin');await send('Page.navigate',{url:preview.url+'/'+suffix});await wait('performance.timeOrigin!=='+origin+'&&typeof ready!=="undefined"&&ready','Local session response');};
 const screenshot=async name=>{await evaluate('document.fonts.ready');const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(qa,name+'.png'),Buffer.from(r.data,'base64'));};
 const visible=selector=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.top>=0&&r.bottom<=innerHeight&&s.visibility==='visible'&&Number(s.opacity)>0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest(${JSON.stringify(selector)})===e})()`);
 const click=async selector=>{const p=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
 // Real pointer clicks at both responsive sizes, before/during the short intro.
 for(const [width,height,name]of [[1440,900,'club-desktop'],[390,844,'club-mobile']]){
  await size(width,height);await navigate();assert.ok(await visible('.club-enter'),'Immediate login target '+width);
  assert.equal(await evaluate('document.querySelector(".club-enter").getAttribute("href")'),'/api/ubd/auth/login');
  await click('.club-enter');await wait('!!document.querySelector("#login-test")','Button reaches local login '+width);
  await navigate();await wait('document.querySelector(".club-hologram").dataset.renderer==="webgl" && document.querySelector(".club-hologram").dataset.intro==="complete"','Three.js scene completes '+width);
  assert.ok(await visible('.club-hologram'),'Clickable logo '+width);assert.ok(await visible('.club-enter'),'Button above fold '+width);assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'No horizontal overflow '+width);
  await screenshot(name);const first=fs.readFileSync(path.join(qa,name+'.png'));await sleep(1100);await screenshot(name+'-floating');assert.notDeepEqual(fs.readFileSync(path.join(qa,name+'-floating.png')),first,'Hologram continues moving after intro '+width);console.log('PASS continuous levitation and rotation '+width);await click('.club-hologram');await wait('!!document.querySelector("#login-test")','Logo reaches local login '+width);
 }
 for(const [width,height]of [[320,568],[360,640],[844,390]]){await size(width,height);await navigate();assert.ok(await visible('.club-enter'),'Small screen / landscape login '+width);}
 await size(390,844);await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});const before=preview.requests.filter(p=>p.includes('club-hologram-3d.')).length;await navigate();await sleep(150);assert.equal(await evaluate('ClubEntrance.renderer'),'static');assert.equal(preview.requests.filter(p=>p.includes('club-hologram-3d.')).length,before,'Reduced motion never loads Three');assert.ok(await visible('.club-hologram'));await click('.club-hologram');await wait('!!document.querySelector("#login-test")','Reduced-motion static logo login');
 await send('Emulation.setEmulatedMedia',{features:[]});
 const fallback=await send('Page.addScriptToEvaluateOnNewDocument',{source:'const originalContext=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith("webgl")?null:originalContext.call(this,type,...args)};'});
 await navigate();await sleep(350);assert.equal(await evaluate('ClubEntrance.renderer'),'static');assert.ok(await visible('.club-enter'));await screenshot('club-mobile-no-webgl');await click('.club-enter');await wait('!!document.querySelector("#login-test")','No-WebGL login');await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:fallback.identifier});
 await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.navigate',{url:preview.url+'/'});await wait('!!document.querySelector(".club-enter")','Static HTML loaded');assert.ok(await visible('.club-enter'),'HTML login without JS');await click('.club-enter');await wait('!!document.querySelector("#login-test")','No-JavaScript login');await send('Emulation.setScriptExecutionDisabled',{value:false});
 await evaluate('sessionStorage.removeItem("ubd-login-animation")');
 // The authenticated landing is intentionally new; guest behavior and weather remain unchanged.
 await send('Network.setCookie',{url:preview.url,name:'__Host-ubd_session',value:preview.token,path:'/',secure:true,httpOnly:true,sameSite:'Lax'});
 for(const [width,height]of [[1440,900],[390,844]]){await size(width,height);await navigate();await wait('identity?.user.id==="'+preview.owner+'"&&!document.querySelector("#portal").hidden&&!!document.querySelector(".ubd-home-hero")','Authorized clubhouse');assert.equal(await evaluate('document.querySelector("#selection").hidden'),true);assert.equal(await evaluate('document.querySelectorAll(".club-renderer canvas").length'),0);}
 for(const file of ['weather-studio.js','holiday-runtime.js'])assert.equal(fs.readFileSync(path.join(web,file),'utf8').replace(/\r\n/g,'\n'),execFileSync('git',['show','HEAD:'+file],{cwd:web,windowsHide:true,encoding:'utf8'}).replace(/\r\n/g,'\n'),'Preserved '+file);
 assert.ok(!preview.requests.some(p=>p.startsWith('/api/ubd/club/')));
 assert.deepEqual(errors,[]);assert.deepEqual(preview.errors,[]);assert.ok(!external.some(u=>u.includes('workers.dev')),'No production Worker request');
 console.log('CLUB VERIFIED: local backend only; desktop/mobile 3D, both login links, small screens, reduced-motion/WebGL/JS fallbacks, authenticated clubhouse and preserved weather.');
}finally{ws?.close();chrome.kill();preview.close();}
