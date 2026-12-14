import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
const web=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.join(web,'dist');
// Resolve only the pinned local package; avoid searching parent directories for config.
const localSources={name:'local-three',setup(builder){
 builder.onResolve({filter:/.*/},args=>{
  const file=args.path==='three'?path.join(web,'node_modules/three/build/three.module.js'):args.path.startsWith('three/addons/')?path.join(web,'node_modules/three/examples/jsm',args.path.slice('three/addons/'.length)):path.resolve(args.importer?path.dirname(args.importer):web,args.path);
  if(!file.startsWith(web+path.sep))throw Error('Source outside web: '+file);return{path:file,namespace:'local-source'};
 });
 builder.onLoad({filter:/.*/,namespace:'local-source'},args=>({contents:fs.readFileSync(args.path,'utf8'),loader:'js'}));
}};
const result=await build({absWorkingDir:web,tsconfigRaw:{},plugins:[localSources],entryPoints:['./club-hologram.js'],bundle:true,minify:true,format:'esm',target:'es2022',write:false,legalComments:'eof'});
const module=result.outputFiles[0].contents,name='club-hologram-3d.'+createHash('sha256').update(module).digest('hex').slice(0,12)+'.js';
for(const file of fs.readdirSync(dist))if(/^club-hologram(?:-3d)?\.[a-f0-9]{12}\.js$/.test(file)&&file!==name)fs.unlinkSync(path.join(dist,file));
let entrance=fs.readFileSync(path.join(web,'entrance.html'),'utf8').replace(/data-hologram-module="[^"]+"/,'data-hologram-module="'+name+'"');fs.writeFileSync(path.join(web,'entrance.html'),entrance);
let html=fs.readFileSync(path.join(dist,'index.html'),'utf8').replace(/<main id="selection"[\s\S]*?<\/main>\s*/,entrance.trimEnd()+'\n');
html=html.replace(/<title>[^<]*<\/title>/,'<title>Ústav bez dozoru · Vstup do klubovny</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Ústav bez dozoru. Soukromá klubovna naší party. Vstup přes svůj Discord účet.">');fs.writeFileSync(path.join(dist,'index.html'),html);
let app=fs.readFileSync(path.join(dist,'app.js'),'utf8');
for(const[first,last,file]of [['const PersonalPointer=','const UserChrome=','pointer-runtime.js'],['const UserChrome=','const RestrictedAccess=','user-chrome.js'],['const SeasonLab=','const AtlasIcons=','public-weather.js']]){
 let a=app.indexOf(first);const b=app.indexOf(last,a);if(a<0||b<0)throw Error('Missing runtime boundaries: '+file);
 if(file==='public-weather.js')a=app.slice(0,a).replace(/(?:\/\/ The same renderer powers the personal portal and the isolated preview\.\s*)+$/,'').length;
 app=app.slice(0,a)+fs.readFileSync(path.join(web,file),'utf8')+'\n'+app.slice(b);
}
let start=app.indexOf('// Guest-only rendering.');
if(start<0)start=app.indexOf('// Guest branding only.');if(start<0)start=app.indexOf('// Public copy only.');
const end=app.indexOf('// Browser receives private profile data only after server authorization.',start);
if(start<0||end<0)throw Error('Cannot locate entrance runtime boundaries; refusing to alter the portal.');
app=app.slice(0,start)+fs.readFileSync(path.join(web,'entrance-runtime.js'),'utf8')+'\n'+fs.readFileSync(path.join(web,'clubhouse-runtime.js'),'utf8')+'\n'+fs.readFileSync(path.join(web,'portal-runtime.js'),'utf8');fs.writeFileSync(path.join(dist,'app.js'),app);
// Reuse existing delivery bundling, restricted to web/vercel.json. Never write root/Worker config.
const delivery=fs.readFileSync(path.join(web,'../bot/build-delivery.mjs'),'utf8').replace("[path.join(web,'vercel.json'),path.join(web,'../vercel.json')]","[path.join(web,'vercel.json')]").replace("'rp-calendar','weather-studio'","'rp-calendar','weather-studio','clubhouse'");
const {buildDelivery}=await import('data:text/javascript;base64,'+Buffer.from(delivery).toString('base64'));buildDelivery(web);
fs.writeFileSync(path.join(dist,name),module);
fs.copyFileSync(path.join(web,'node_modules/three/LICENSE'),path.join(dist,'THREE-LICENSE.txt'));
console.log('Guest entrance built with local Three.js bundle: '+name+'. No Worker or database changes.');
