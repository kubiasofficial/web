// Personal Christmas decoration shares the global weather renderer.
const Holiday=(()=>{
 let root=null,mark=null,previewing=false,active=false,sound=null;const originals=new WeakMap();
 function update(){
  if(!identity?.admin?.owner)previewing=false;const p=SeasonAtmosphere.settings;
  active=!!identity&&!identity.restricted&&!/^#(?:manage|seasons)(?:\/|$)/.test(location.hash)&&SeasonAtmosphere.mode!=='off'&&p.holidayEnabled&&(previewing||SeasonAtmosphere.holidayWanted);
  document.body.classList.toggle('christmas-week',active);if(root){root.hidden=!active;root.classList.toggle('holiday-paused',document.hidden||p.simple);root.dataset.garland=String(p.garland);root.dataset.ribbons=String(p.ribbons);root.querySelector('.weather-pine-garland').hidden=!p.garland;}
  if(mark)mark.hidden=!active||!p.wreath;
  const greeting=document.querySelector('.account-welcome h2');if(greeting){if(active){if(!originals.has(greeting))originals.set(greeting,greeting.textContent);const text='Klidný vánoční večer, '+identity.user.name+'.';if(greeting.textContent!==text)greeting.textContent=text;}else if(originals.has(greeting)){greeting.textContent=originals.get(greeting);originals.delete(greeting);}}
  SeasonAtmosphere.festive(active);
 }
 function chime(){if(!active||!SeasonAtmosphere.settings.sounds||SeasonAtmosphere.settings.simple||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;sound??=new Audio();sound.resume();const t=sound.currentTime;for(const [i,f]of [1318,1760,2093].entries()){const o=sound.createOscillator(),g=sound.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.012,t+i*.07+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.07+.6);o.connect(g);g.connect(sound.destination);o.start(t+i*.07);o.stop(t+i*.07+.65);}}catch{}}
 function init(){if(root)return;root=document.createElement('div');root.className='holiday-decoration';root.setAttribute('aria-hidden','true');root.innerHTML='<div class="weather-pine-garland">'+Array.from({length:12},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'<b class="weather-bow"></b></div><span class="holiday-brand-mark"><img src="'+mediaURL('NH.png',160)+'" width="40" height="40" alt=""><svg class="weather-wreath" viewBox="0 0 200 200" aria-hidden="true"></svg></span>';WeatherStudio.decorate(root);document.body.append(root);mark=root.querySelector('.holiday-brand-mark');document.querySelector('.brand').prepend(mark);document.querySelector('.brand').addEventListener('click',chime);document.addEventListener('visibilitychange',()=>{if(document.hidden)sound?.suspend();update();});window.addEventListener('hashchange',update);update();}
 function controls(host){const p=document.createElement('p');p.className='web-muted';p.textContent='Vánoční výzdoba se nastavuje společně s počasím. Automaticky se objeví 20.–27. prosince.';host.append(p);}
 function preview(v){if(!identity?.admin?.owner)return;previewing=!!v;update();}
 return{init,update,controls,preview,get active(){return active;}};
})();
