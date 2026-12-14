// Local test backend only. No production proxy, tokens, credentials or persistent DB.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
export const web=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function createPreview(options={}){
 const release=options.release===true;
 if(release&&options.fixtures)throw Error('Release preview cannot load clubhouse fixtures');
 const {default:worker}=release?await import('../../bot/worker-slash-cleanup.js'):await import('../../bot/worker.js');
 const dist=path.join(web,'dist'),sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync(path.join(web,'../bot/archive-schema.sql'),'utf8'));
 if(!release)sql.exec(fs.readFileSync(path.join(web,'../bot/clubhouse-schema.sql'),'utf8'));
 const db={prepare(query){return{bind(...values){const st=sql.prepare(query);return{async first(){return st.get(...values)||null;},async all(){return{results:st.all(...values)};},async run(){return st.run(...values);},sync(){return st.run(...values);}};}};},batch(list){sql.exec('BEGIN');try{const results=list.map(s=>s.sync());sql.exec('COMMIT');return Promise.resolve(results);}catch(e){sql.exec('ROLLBACK');throw e;}},withSession(){return db;}};
 const owner='417061947759001600',token='a'.repeat(64),hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
 sql.prepare('INSERT INTO archive_sessions VALUES (?, ?, ?, ?, ?, ?)').run(hash,owner,'kubiasofficial','data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>','test-csrf',Math.floor(Date.now()/1000)+3600);
 const other='336271739065466892',otherToken='b'.repeat(64),otherHash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(otherToken))).toString('hex');
 sql.prepare('INSERT INTO archive_sessions VALUES (?,?,?,?,?,?)').run(otherHash,other,'BuFu [TEST]','https://cdn.discordapp.com/embed/avatars/1.png','test-csrf-other',Math.floor(Date.now()/1000)+3600);
 const prod='https://web-mocha-seven-71.vercel.app',env={ARCHIVE_DB:db,DISCORD_APPLICATION_ID:'1566440414007918622',DISCORD_GUILD_ID:'1561680787676467230',DISCORD_BOT_TOKEN:'test-only',CLUB_INGEST_SECRET:'test-only-shared-key-not-a-live-secret'},requests=[],errors=[],originalFetch=globalThis.fetch,controls={delay:options.delay||0,failSession:false,photosLocked:false,otherPhotosVisible:false};
 const guild=env.DISCORD_GUILD_ID,bot=env.DISCORD_APPLICATION_ID,photos='1561681762906800159',text='1561681714567323789',voice='1561680788418863219',avatar='https://cdn.discordapp.com/embed/avatars/0.png';
 const photoMessages=[3,2,1].map(n=>({id:'156168176290680016'+n,channel_id:photos,timestamp:new Date(Date.now()-(4-n)*3600000).toISOString(),author:{id:owner,username:'Test photo'},attachments:[{id:'156168176290680017'+n,url:'https://cdn.discordapp.com/attachments/'+photos+'/156168176290680017'+n+'/test.webp',content_type:'image/webp',size:10000}]}));
 const manifest=JSON.parse(fs.readFileSync(path.join(dist,'media-manifest.json'),'utf8'));
 const portraits=new Map([[owner,'nathaniel'],[other,'vincent'],['100000000000000001','katie'],['100000000000000002','daniel']]);
 const sampleNames=new Map([[owner,'kubiasofficial'],[other,'BuFu'],['100000000000000001','Luna'],['100000000000000002','Eda']]);
 if(options.fixtures){
  const now=Math.floor(Date.now()/1000);
  const channels=[{id:voice,members:[owner,other]},{id:'1565078184565940245',members:['100000000000000001','100000000000000002']}];
  for(let n=0;n<6;n++)sql.prepare('INSERT INTO clubhouse_messages VALUES(?,?,?,?)').run('156168176290680018'+n,text,n<4?'100000000000000001':other,now-n*90);
  for(const [key,state]of [['voice',{channels,last:{id:voice,at:now}}],['started',{}],['heartbeat',{}]])sql.prepare('INSERT INTO clubhouse_state VALUES(?,?,?)').run(key,JSON.stringify(state),key==='started'?now-3600:now);
 }
 if(release){
  delete env.CLUB_INGEST_SECRET;
  env.DISCORD_CLIENT_SECRET='local-simulation-only';
 }
 controls.photoMessages=photoMessages;
 controls.discordRequests=[];
 globalThis.fetch=async (input,init)=>{const url=new URL(String(input));if(['localhost','127.0.0.1'].includes(url.hostname))return originalFetch(input,init);
  controls.discordRequests.push(url.pathname);
  if(controls.discordDown)return Response.json({error:'Simulated Discord outage'},{status:503});
  if(release){
   // Only the identity provider is simulated. The Worker handles state, cookies and sessions.
   if(url.href==='https://discord.com/api/v10/oauth2/token'){
    const code=init.body.get('code');
    return ['success','other'].includes(code)?Response.json({access_token:'local-'+code}):Response.json({error:'invalid_grant'},{status:400});
   }
   if(url.href==='https://discord.com/api/v10/users/@me'){
    const auth=init.headers.Authorization;
    if(!['Bearer local-success','Bearer local-other'].includes(auth))return Response.json({}, {status:401});
    return Response.json({id:auth==='Bearer local-other'?other:owner});
   }
   if(![owner,other].some(id=>url.href==='https://discord.com/api/v10/guilds/'+guild+'/members/'+id))throw Error('Unexpected non-login request in release preview');
  }
  if(url.hostname==='cdn.discordapp.com'&&url.pathname.startsWith('/attachments/')){
   const index=photoMessages.findIndex(message=>message.attachments[0].url===url.href);
   const photo=[manifest['entrance-station-dusk-v1.png'][0].url,manifest['station-empty-v4.png'][0].url,manifest['archive-office.png'][0].url][index];
   if(!photo)return new Response(null,{status:404});
   return new Response(fs.readFileSync(path.join(dist,photo)),{headers:{'Content-Type':'image/webp'}});
  }
  if(url.hostname==='discord.com'){
   const route=url.pathname.replace('/api/v10',''),id=route.split('/').at(-1);
   if(route==='/guilds/'+guild)return Response.json({id:guild,owner_id:owner});
   if(route==='/guilds/'+guild+'/roles')return Response.json([{id:guild,permissions:'66560'},{id:'bot-role',permissions:'8'}]);
   const channels=[
    {id:photos,guild_id:guild,type:0,name:'fotografie',permission_overwrites:[
     ...(!controls.otherPhotosVisible?[{id:other,type:1,deny:'1024',allow:'0'}]:[]),
     ...(controls.photosLocked?[{id:guild,type:0,deny:'65536',allow:'0'}]:[])]},
    {id:text,guild_id:guild,type:0,name:'pokec',permission_overwrites:controls.hideText?[{id:other,type:1,deny:'1024',allow:'0'}]:[]},
    ... [voice,'1565078184565940245','1561680788418863218','1561680788418863299'].map((id,index)=>({id,guild_id:guild,type:2,name:options.fixtures?['Klubovna','Po práci','Herní koutek','Mimo výběr'][index]:'Klubovna [TEST] '+index,permission_overwrites:controls.hideVoice?[{id:other,type:1,deny:'1024',allow:'0'}]:[]}))];
   if(route==='/guilds/'+guild+'/channels')return Response.json(channels);
   if(route==='/channels/'+id)return Response.json(channels.find(c=>c.id===id)||{},{status:channels.some(c=>c.id===id)?200:404});
   if(route==='/channels/'+photos+'/messages')return Response.json(photoMessages);
   if(route.startsWith('/channels/'+photos+'/messages/'))return Response.json(photoMessages.find(m=>m.id===id)||{},{status:photoMessages.some(m=>m.id===id)?200:404});
   if(controls.failedMember===id)return Response.json({error:'Simulated rate limit'},{status:429});
   if(options.fixtures&&sampleNames.has(id))return Response.json({user:{id,username:sampleNames.get(id),bot:false},nick:sampleNames.get(id),roles:[]});
   return Response.json({user:{id,username:id===owner?'kubiasofficial':id===other?'BuFu [TEST]':'Test player',bot:id===bot},nick:id===owner?'kubiasofficial':id===other?'BuFu [TEST]':'Test player',roles:id===bot?['bot-role']:[]});
  }throw Error('External backend access blocked: '+url.origin);};
 const baselineCache=new Map();
 const baseline=file=>{if(!baselineCache.has(file))baselineCache.set(file,execFileSync('git',['show','HEAD:dist/'+file],{cwd:web,windowsHide:true,maxBuffer:10*1024*1024}));return baselineCache.get(file);};
 const server=createServer(async(req,res)=>{
  try{
   let pathname=new URL(req.url,'http://localhost').pathname;requests.push(pathname);
   if(options.authFlow&&pathname.startsWith('/__test/snapshots/')){
    const name=pathname.slice('/__test/snapshots/'.length);
    if(!/^ubd-(home-(demo|empty)|menu|redm)-(desktop|mobile|mobile-reading)\.png$/.test(name)){res.writeHead(404);res.end();return;}
    const file=path.join(web,'.qa',name);
    if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'no-store'});res.end(fs.readFileSync(file));return;
   }
   if(options.authFlow&&pathname==='/__test/account'){const who=new URL(req.url,'http://localhost').searchParams.get('who');res.writeHead(302,{Location:'/#','Set-Cookie':'__Host-ubd_session='+(who==='other'?otherToken:token)+'; Path=/; Secure; HttpOnly; SameSite=Lax'});res.end();return;}
   if(options.authFlow&&pathname==='/__test/discord-return'){
    if(release){
     const state=req.headers.cookie?.match(/(?:^|; )__Host-ubd_oauth=([a-f0-9]{64})/)?.[1];
     const result=new URL(req.url,'http://localhost').searchParams.get('result');
     const query=new URLSearchParams({state,...(result==='cancelled'?{error:'access_denied'}:{code:result})});
     res.writeHead(302,{Location:'/api/ubd/auth/callback?'+query});res.end();return;
    }
    const result=new URL(req.url,'http://localhost').searchParams.get('result'),success=result==='success';res.writeHead(302,{Location:success?'/#':'/?login='+(result==='cancelled'?'cancelled':'failed'),'Set-Cookie':'__Host-ubd_session='+(success?token:'')+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(success?'3600':'0')});res.end();return;
   }
   if(options.authFlow&&pathname==='/__test/animation.gif'){const file=path.join(web,'.qa/login-return.gif');if(fs.existsSync(file)){res.writeHead(200,{'Content-Type':'image/gif','Cache-Control':'no-store'});res.end(fs.readFileSync(file));}else{res.writeHead(404);res.end();}return;}
   if(release&&pathname==='/api/ubd/auth/login'){
    const response=await worker.fetch(new Request(prod+'/auth/login'),env);
    const authorization=new URL(response.headers.get('Location'));
    if(response.status!==302||authorization.origin!=='https://discord.com'||authorization.searchParams.get('redirect_uri')!==prod+'/api/ubd/auth/callback'||authorization.searchParams.get('client_id')!==bot||!response.headers.get('Set-Cookie')?.startsWith('__Host-ubd_oauth='+authorization.searchParams.get('state')+';'))throw Error('Unexpected OAuth redirect');
    res.setHeader('Set-Cookie',response.headers.getSetCookie());
   }
   if(options.authFlow&&pathname==='/api/ubd/auth/login'){
    res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local Discord return simulator</title><body style="background:#0b0714;color:#ddc8fc;font:16px/1.7 Arial;max-width:560px;margin:12vh auto;padding:24px"><p style="font-size:11px;letter-spacing:2px">POUZE MÍSTNÍ SIMULÁTOR</p><h1 style="font-weight:400">Návrat z Discordu</h1><p>Toto není přihlášení do Discordu. Vyber testovací výsledek; účet a profilová fotka jsou testovací údaje lokálního backendu.</p><p><a id="test-success" style="color:#c399ff" href="/__test/discord-return?result=success">Úspěšný návrat ↗</a></p><p><a id="test-cancel" style="color:#c399ff" href="/__test/discord-return?result=cancelled">Zrušit přihlášení ↗</a></p><p><a id="test-fail" style="color:#c399ff" href="/__test/discord-return?result=failed">Vrátit chybu ↗</a></p>');return;
   }
   if(pathname==='/api/ubd/auth/login'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end('<!doctype html><title>Local login test</title><p id="login-test">TEST: existing Discord login route reached. No real OAuth request was made.</p>');return;}
   if(pathname.startsWith('/api/ubd/')){
    if(release&&pathname.startsWith('/api/ubd/club/'))throw Error('Release attempted a clubhouse API call');
    if(options.authFlow&&pathname==='/api/ubd/auth/session'&&req.headers.cookie?.includes('__Host-ubd_session=')){if(controls.delay)await new Promise(r=>setTimeout(r,controls.delay));if(controls.failSession){res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Test session failure'}));return;}}
    const chunks=[];for await(const chunk of req)chunks.push(chunk);const headers={...req.headers};if(headers.origin?.startsWith('http://localhost:'))headers.origin=prod;
    if(options.fixtures&&options.keepDemoFresh&&pathname==='/api/ubd/club/summary'){
     sql.prepare("UPDATE clubhouse_state SET updated_at=? WHERE key IN ('heartbeat','voice')").run(Math.floor(Date.now()/1000));
    }
    const response=await worker.fetch(new Request(prod+req.url.replace('/api/ubd',''),{method:req.method,headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),env);
    if(options.fixtures&&pathname==='/api/ubd/club/summary'&&response.ok){
     const data=await response.json();
     const members=(data.voice?.channels||[]).flatMap(channel=>channel.members);
     if(data.master?.leader)members.push(data.master.leader);
     for(const member of members){
      const key=portraits.get(member.id);
      if(key)member.avatar=manifest['icon-'+key+'.png'][0].url;
     }
     res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));return;
    }
    const outgoing=Object.fromEntries(response.headers);
    if(response.headers.has('Set-Cookie'))outgoing['set-cookie']=response.headers.getSetCookie();
    if(outgoing.location){
     const target=new URL(outgoing.location,prod);
     if(target.origin!==prod)throw Error('External preview redirect blocked');
     outgoing.location=target.pathname+target.search+target.hash;
    }
    res.writeHead(response.status,outgoing);res.end(Buffer.from(await response.arrayBuffer()));return;
   }
   const old=pathname.startsWith('/baseline/');if(old)pathname=pathname.slice('/baseline'.length);
   const relative=decodeURIComponent(pathname==='/'?'/index.html':pathname).slice(1),filename=path.resolve(dist,relative);
   if(!filename.startsWith(dist+path.sep)){res.writeHead(403);res.end();return;}
   let body=old&&(/^(index\.html|(?:app|site)\.[a-f0-9]{12}\.(js|css))$/.test(relative))?baseline(relative):fs.existsSync(filename)?fs.readFileSync(filename):null;
   if(!body){res.writeHead(404);res.end();return;}
   if(options.discordWidgets&&!release&&/^app(?:\.[0-9a-f]{12})?\.js$/.test(relative))body=body.toString().replace('const discordWidgets=false;','const discordWidgets=true;');
   if(options.authFlow&&relative==='index.html'){
    const label=options.fixtures?'DEMO · TESTOVACÍ DATA':release?'LOKÁLNÍ NÁHLED · BEZ ŽIVÝCH DAT':'LOKÁLNÍ NÁHLED · TESTOVACÍ DATA';
    const demo=options.fixtures?'<style>.ubd-home h2::after{content:"DEMO";display:inline-block;vertical-align:middle;margin-left:9px;padding:4px 6px;border:1px solid #bd7eff80;border-radius:5px;font:700 10px Arial;letter-spacing:1px;color:#dfbaff;background:#70369163}</style>':'';
    body=body.toString().replace('</head>',demo+'</head>').replace('<body>','<body><aside role="note" style="position:fixed;top:0;left:8px;z-index:20000;padding:1px 5px;border-radius:4px;background:#100b18ed;color:#dfc4ff;font:9px Arial;letter-spacing:.5px;pointer-events:none">'+label+'</aside>');
   }
   const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain'}[path.extname(filename)]||'application/octet-stream';res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store'});res.end(body);
  }catch(error){errors.push(String(error));res.writeHead(500);res.end('Local preview error');}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://localhost:'+server.address().port;
 if(options.authFlow){const manifest=JSON.parse(fs.readFileSync(path.join(dist,'media-manifest.json'),'utf8')),avatar=url+'/'+manifest['icon-nathaniel.png'].find(v=>v.width>=160).url;sql.prepare('UPDATE archive_sessions SET avatar=? WHERE user_id=?').run(avatar,owner);}
 return{url,server,requests,errors,owner,other,token,otherToken,controls,sql,env,close(){server.closeAllConnections();server.close();sql.close();globalThis.fetch=originalFetch;}};
}
if(process.argv.includes('--serve')){const fixtures=process.argv.includes('--fixtures');const preview=await createPreview({authFlow:true,fixtures,keepDemoFresh:fixtures,release:!fixtures,discordWidgets:fixtures,delay:process.argv.includes('--auth-flow')?1000:0});console.log('LOCAL TEST PREVIEW: '+preview.url+' (local backend and simulated login only)');for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{preview.close();process.exit();});}
