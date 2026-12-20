import {character} from './room404-art.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const arc=t=>4*t*(1-t);
const between=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),k:mix(a.k,b.k,t)});

// Coordinates are measured in the room. A pose is anchored at the soles,
// k converts the pet's 200 x 306 SVG units to CSS pixels.
export async function perform(scene,pet,action,active,cue,commit,chooseFridge){
 let selected=action;
 const $=s=>scene.querySelector(s);
 const actor=$('.r4-actor'),model=$('.r4-model'),bubble=$('.r4-actor p');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const home={x:actor.offsetLeft,y:actor.offsetTop+actor.offsetHeight,k:actor.offsetWidth/200};
 const mobile=matchMedia('(max-width:760px)').matches;
 const floor=$('.r4-tiles').offsetTop;
 function point(slot,x,y){
  const el=$('.r4-'+slot);
  return {x:el.offsetLeft+x*el.offsetWidth,y:el.offsetTop+y*el.offsetHeight};
 }
 const fridge=point('fridge',137/220,196/316);
 const drinkShelf=point('fridge',98/220,107/316);
 const pad=point('console',.5,85/140);
 const sofa=$('.r4-sofa').offsetWidth;
 const seat=point('sofa',.5,125/225);
 const k=home.k*(mobile?.62:.79);
 const fridgeTarget={x:fridge.x+130*k,y:Math.max(floor+22*k,fridge.y+155*k),k};
 const target={
  fridge:fridgeTarget,
  sweep:{x:home.x-scene.clientWidth*(mobile?.19:.22),y:home.y-27*k,k},
  sleep:{x:seat.x-18*k,y:mix(floor,home.y,mobile?.24:.68),k},
  play:{x:pad.x-95*k,y:mix(floor,home.y,mobile?.21:.65),k}
 }[action.id];
 const direction=Math.sign(target.x-home.x)||1;
 const held=document.createElement('div');
 held.className='r4-held';
 held.setAttribute('aria-hidden','true');
 scene.append(held);
 const phase=name=>scene.dataset.phase=name;
 function check(){
  if(!active()||!scene.isConnected)throw new DOMException('Room closed','AbortError');
 }
 // Cap long gaps so a slow frame or background tab cannot skip an interaction.
 function tween(ms,paint,short=0){
  check();
  const duration=reduced?short:ms;
  if(!duration){paint(1);return Promise.resolve();}
  return new Promise((resolve,reject)=>{
   let last,elapsed=0;
   function frame(now){
    try{
     check();
     elapsed+=last===undefined?0:Math.min(80,now-last);last=now;
     const t=Math.min(1,elapsed/duration);
     paint(t);
     if(t<1)requestAnimationFrame(frame);else resolve();
    }catch(error){reject(error);}
   }
   requestAnimationFrame(frame);
  });
 }
 let face,feet,hands,arms,torso,head;
 let facing=0;
 function expression(emotion=''){
  model.innerHTML=character(pet,emotion);
  face=$('.r4-actor [data-layer=face]');
  feet=[...model.querySelectorAll('[data-layer=body] path')].slice(0,2);
  hands=[...model.querySelectorAll('[data-layer=hands] circle')];
  model.querySelector('[data-layer=clothing] path').style.visibility='hidden';
  head=model.querySelector('.r4-head');
  torso=[model.querySelector('[data-layer=clothing]'),model.querySelector('[data-layer=accessories]'),head];
  arms=hands.map(hand=>{
   const arm=document.createElementNS('http://www.w3.org/2000/svg','path');
   model.querySelector('.r4-pet').append(arm,hand);
   arm.setAttribute('fill','#9056ad');arm.setAttribute('stroke','#291337');arm.setAttribute('stroke-width',4);
   hand.setAttribute('fill','#995eb9');hand.setAttribute('stroke','#291337');hand.setAttribute('stroke-width',5);
   return arm;
  });
  hand(0,30,234);hand(1,170,234);
  look(facing);
 }
 function look(turn){
  facing=turn;
  const scale=1-.27*Math.abs(turn);
  face.setAttribute('transform',`translate(${100+turn*35} 0) scale(${scale} 1) translate(-100 0)`);
 }
 function hand(i,x,y){
  const sx=i?151:49;
  const length=Math.hypot(x-sx,y-194)||1;
  const nx=(y-194)/length*12,ny=(sx-x)/length*12;
  hands[i].setAttribute('transform',`translate(${x} ${y})`);
  arms[i].setAttribute('d',`M${sx-nx} ${194-ny}L${x-nx} ${y-ny}L${x+nx} ${y+ny}L${sx+nx} ${194+ny}Q${sx} 175 ${sx-nx} ${194-ny}Z`);
 }
 function place(p,angle=0){
  actor.style.transform=`translateX(-50%) translate(${p.x-home.x}px,${p.y-home.y}px) scale(${p.k/home.k})`;
  model.style.transform=`rotate(${angle}deg)`;
 }
 async function walk(from,to,dir){
  phase('turn');
  const startFacing=facing;
  await tween(180,t=>look(mix(startFacing,dir,ease(t))));
  phase('walk');
  const distance=Math.hypot(to.x-from.x,to.y-from.y);
  const steps=Math.max(4,Math.ceil(distance/(48*(from.k+to.k)/2)));
  let landed=0;
  await tween(steps*183,t=>{
   const pos=between(from,to,t);
   place(pos);
   const count=t*steps,step=Math.min(steps-1,Math.floor(count)),u=count-step;
   // Each planted foot holds its contact point until the opposite boot lands.
   feet.forEach((foot,i)=>{
    const swing=step%2===i;
    const planted=n=>n<=0?0:n>=steps-1?steps:n+.5;
    const contact=swing?mix(planted(step-1),planted(step+1),ease(u)):planted(step);
    const anchor=between(from,to,contact/steps);
    const dx=(anchor.x-pos.x+(i?36:-36)*(anchor.k-pos.k))/pos.k;
    const dy=(anchor.y-pos.y)/pos.k-(swing?16*arc(u):0);
    foot.setAttribute('transform',`translate(${dx} ${dy})`);
   });
   // The swing ends at each whole step. Reduced motion skips the entire walk.
   if(!reduced&&Math.floor(count)>landed){
    landed=Math.floor(count);
    cue(landed%2?'step-soft-a':'step-soft-b');
   }
   const bounce=arc(u)*6;
   for(const node of torso)node.style.translate=`0px -${bounce}px`;
   const swing=Math.sin(count*Math.PI)*13;
   hand(0,30+swing,234-bounce);hand(1,170-swing,234-bounce);
  });
  for(const foot of feet)foot.removeAttribute('transform');
  for(const node of torso)node.style.translate='';
  await tween(120,t=>look(dir*mix(1,.55,t)));
 }
 function hold(selector,viewBox){
  const source=$(selector);
  held.innerHTML=`<svg viewBox="${viewBox} 66 44">${source.outerHTML}</svg>`;
  const item=held.querySelector('g');
  item.removeAttribute('class');item.removeAttribute('transform');
 }
 function carry(x,y,width,tilt=0){
  held.style.width=width+'px';
  held.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${tilt}deg)`;
 }
 const world=(x,y)=>({x:target.x+(x-100)*k,y:target.y+(y-306)*k});
 const local=(p,point)=>[100+(point.x-p.x)/k,306+(point.y-p.y)/k];
 async function feed(){
  const hinge=$('.r4-hinge');
  function open(t){
   hinge.setAttribute('transform',`translate(27 13) skewY(${Math.sin(t*2)*8}) scale(${mix(1,.1,t)} 1) translate(-27 -13)`);
  }
  phase('open');
  let sealed=true;
  await tween(460,t=>{
   open(ease(t));
   if(sealed&&t>=.08){sealed=false;cue('seal');}
  },110);
  phase('choose');
  selected=await chooseFridge();
  check();
  if(!selected){
   phase('close');
   await tween(420,t=>open(1-ease(t)),100);
   hinge.removeAttribute('transform');cue('shut');
   return;
  }
  scene.dataset.action=selected.id;
  const shelf=selected.id==='drink'?drinkShelf:fridge;
  const [x,y]=local(target,shelf);
  await tween(340,t=>hand(0,mix(30,x,t),mix(234,y+12,t)),80);
  phase('take');
  const sipping=selected.id==='drink';
  hold(sipping?'.r4-drink-prop':'.r4-food','-33 -23');
  scene.classList.add('r4-taken');
  const lift=world(34,182);
  await tween(400,t=>{
   const food=between(shelf,lift,ease(t));
   const [hx,hy]=local(target,food);
   hand(0,hx,hy+15);look(-.55*(1-t));
   carry(food.x,food.y,k*76,-8*t);
  },140);
  if(sipping){
   phase('drink');expression('eat');
   let sipped=false;
   await tween(1060,t=>{
    const liftRatio=ease(Math.min(1,t/.28,(1-t)/.22));
    const glass=between(lift,world(95,133),liftRatio);
    const [hx,hy]=local(target,glass);
    hand(0,hx-7*liftRatio,hy+17);
    const remaining=1-ease(Math.max(0,(t-.73)/.27));
    carry(glass.x,glass.y,76*k*remaining,36*liftRatio);
    held.style.opacity=String(remaining);
    if(!sipped&&t>=.27){sipped=true;cue('drink-sip');}
   },740);
  }else{
  phase('eat');expression('eat');
  let bitten=false;
  await tween(1150,t=>{
   const bite=Math.min(1,t*3),chew=Math.max(0,(t-.33)*3);
   const food=between(lift,world(100,136),ease(bite));
   const size=Math.max(0,1-Math.floor(chew*1.5)/3);
   const [hx,hy]=local(target,food);
   hand(0,hx-12*bite,hy+19);hand(1,170-46*bite,234-74*bite);
   head.style.translate='0 '+(Math.sin(chew*Math.PI*4)*4)+'px';
   carry(food.x,food.y,76*k*size,-8*(1-bite));
   if(!bitten&&size<1){bitten=true;cue('burger-bite');}
  },570);
  }
  held.replaceChildren();expression('joy');
  phase('close');
  cue(sipping?'pet-ah':'pet-mmm');
  await tween(sipping?425:810,()=>{},sipping?405:760);
  await tween(420,t=>{open(1-ease(t));hand(0,30-17*arc(t),234-60*arc(t));},100);
  hinge.removeAttribute('transform');cue('shut');
 }
 async function sleep(){
  const bed={x:seat.x,y:seat.y,k:sofa*.72/306};
  const up={...bed,x:seat.x-sofa*.12};
  phase('climb');
  await tween(550,t=>{
   const p=between(target,up,ease(t));
   p.y-=arc(t)*sofa*.14;
   place(p,-9*arc(t));look(.55*(1-t));hand(1,170,234-65*arc(t));
  },90);
  cue('cushion');
  function lie(t){
   const tilt=ease(t);
   place({x:up.x-sofa*.24*tilt,y:seat.y-sofa*.19*tilt,k:bed.k},90*tilt);
  }
  phase('lie');
  let yawned=false;
  await tween(480,t=>{
   lie(t);
   if(!yawned&&t>=.22){yawned=true;cue('pet-yawn');}
  },160);
  expression('sleep');phase('sleep');
  look(0);
  let snored=false;
  await tween(1720,t=>{
   head.style.translate=`${Math.sin(t*Math.PI*4)*2}px 0`;
   if(!snored&&t>=.42){snored=true;cue('snore');}
  },970);
  phase('wake');expression('joy');
  await tween(350,t=>lie(1-t),60);
  await tween(400,t=>{
   const p=between(up,target,ease(t));
   p.y-=arc(t)*sofa*.09;
   place(p);
  },60);
 }
 async function play(){
  phase('reach');
  const jump={...target,y:pad.y+140*k};
  const grip=world(100,225);
  // Follow the same path on pickup and return, including the jump to the shelf.
  function reach(t){
   const p=between(target,jump,t);
   place(p);
   hand(1,170+25*t,234-68*t);
   hand(0,30+42*t,234-8*t);
  }
  function pickup(t){
   const p=between(jump,target,t*t);
   const g={x:mix(pad.x,grip.x,t),y:p.y+mix(pad.y-jump.y,grip.y-target.y,t)};
   place(p);look(.55*(1-t));
   const [x,y]=local(p,g);
   hand(1,x-5+42*t,y+6);hand(0,72-10*t,226+5*t);
   carry(g.x,g.y,mix($('.r4-console').offsetWidth*66/180,k*122,t),-13*arc(t));
  }
  await tween(360,t=>reach(1-(1-t)**2),80);
  hold('.r4-pad','57 63');scene.classList.add('r4-taken');
  phase('pickup');cue('click');await tween(460,pickup,130);
  expression('joy');phase('play');cue('arcade-ready');
  let hit=false,won=false;
  await tween(2910,t=>{
   if(!hit&&t>=.34){hit=true;cue('arcade-hit');}
   if(!won&&t>=.73){won=true;cue('arcade-win');}
   const tilt=reduced?0:Math.sin(t*Math.PI*6);
   carry(grip.x,grip.y,k*122,tilt*12);
   hand(0,62,231-tilt*8);hand(1,137,231+tilt*8);
   head.style.rotate=tilt*4+'deg';
  },1690);
  phase('return-pad');head.style.rotate='';
  await tween(330,t=>pickup(1-t),70);
  held.replaceChildren();scene.classList.remove('r4-taken');
  await tween(340,t=>reach(1-t*t),70);
 }
 async function sweep(){
  phase('sweep');
  look(0);
  held.innerHTML='<svg viewBox="-18 -4 36 96"><path d="M0 0v63" stroke="#ba8b64" stroke-width="5" stroke-linecap="round"/><path d="M-5 60h10l10 23Q0 91-15 83Z" fill="#dfb75e" stroke="#4f2d39" stroke-width="2"/><path d="m-4 69-3 15m11-15 3 15M0 70v15" fill="none" stroke="#b37e4b" stroke-width="1.5"/></svg>';
  const svg=held.querySelector('svg');
  svg.style.transformOrigin='50% 20%';
  let sounded=-1;
  await tween(7360,t=>{
   const stroke=t*10,step=Math.floor(stroke),part=stroke-step;
   const swing=Math.sin(stroke*Math.PI);
   if(step<10&&step!==sounded&&part>=.09){sounded=step;cue(step%2?'sweep-soft-b':'sweep-soft-a');}
   const side=28*Math.sin(t*Math.PI*2);
   const p=world(61+27*swing+side,250+4*Math.sin(stroke*Math.PI));
   const [hx,hy]=local(target,p);
   hand(0,hx,hy-19);hand(1,hx+20,hy-29);
   carry(p.x,p.y,k*48);
   svg.style.rotate=(swing*24-10)+'deg';
   head.style.translate=(swing*3)+'px 0';
  },820);
  held.replaceChildren();
 }
 scene.dataset.action=action.id;
 try{
  expression();bubble.textContent='';
  await walk(home,target,direction);
  await ({fridge:feed,sleep,play,sweep})[action.id]();
  check();phase('done');
  if(selected)await commit(selected);
  check();expression('joy');
  await walk(target,home,-direction);
  await tween(170,t=>look(-direction*.55*(1-t)));
  return selected;
 }finally{
  held.remove();scene.classList.remove('r4-taken');
  $('.r4-hinge').removeAttribute('transform');
  actor.removeAttribute('style');model.removeAttribute('style');
  delete scene.dataset.phase;
 }
}
