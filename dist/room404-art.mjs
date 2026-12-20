export const options={
 base:{boy:'Kluk',girl:'Holka',neutral:'Neutrální'},
 eyes:{round:'Oválné',dot:'Kulaté',arc:'Veselé',sleepy:'Přivřené'},
 color:{pink:'Růžová',aqua:'Tyrkysová',gold:'Zlatá',blue:'Modrá',mint:'Zelená',white:'Bílá'},
 brows:{none:'Bez obočí',soft:'Oblé',bold:'Výrazné',raised:'Zvednuté'},
 mouth:{smile:'Úsměv',grin:'Smích',small:'Malý úsměv',wow:'Údiv'},
 suit:{violet:'Fialová',ocean:'Modrá',moss:'Zelená',ember:'Měděná'},
 visor:{violet:'Fialové',night:'Noční',teal:'Tyrkysové'},
 patch:{ubd:'UBD',crow:'Vrána',moon:'Měsíc',star:'Hvězda',bolt:'Blesk'}
};
const colors={pink:'#f4b4ff',aqua:'#7dfff8',gold:'#ffd383',blue:'#90baff',mint:'#aaffbd',white:'#fff'};
const eyes={
 round:'<rect x="-7" y="-16" width="14" height="31" rx="7"/><circle cx="3" cy="-9" r="2.6" fill="white"/>',
 dot:'<circle r="10"/><circle cx="3" cy="-4" r="3" fill="white"/>',
 arc:'<path d="M-9 4Q0 -13 9 4" fill="none" stroke="currentColor" stroke-width="6"/>',
 sleepy:'<path d="M-9 -4H9Q9 11 0 11T-9 -4"/><circle cx="4" r="2" fill="white"/>',
 asleep:'<path d="M-10 0Q0 9 10 0" fill="none" stroke="currentColor" stroke-width="5"/>'
};
const brows={none:'',soft:'M-10 0Q0 -8 10 0',bold:'M-11 -3L10 3',raised:'M-10 2L8 -4'};
const mouths={smile:'M-16 0Q0 17 16 0',grin:'M-15 -1H15Q12 13 0 13T-15 -1',small:'M-9 0Q0 8 9 0',wow:'M-6 2a6 7 0 1 0 12 0a6 7 0 1 0 -12 0',hungry:'M-12 5Q-4 0 12 -2'};
export function feature(key,id){
 if(key==='eyes')return `<g fill="currentColor">${[-20,20].map(x=>`<g transform="translate(${x} 0)">${eyes[id]}</g>`).join('')}</g>`;
 if(key==='brows')return id==='none'?'':`<path d="${brows[id]}" transform="translate(-19 0)"/><path d="${brows[id]}" transform="translate(19 0) scale(-1 1)"/>`;
 return `<path d="${mouths[id]}"/>`;
}
export function sample(key,id){
 if(key==='base')return options.base[id];
 if(key==='patch')return badges[id];
 if(key==='suit'||key==='visor'){const tint=(key==='suit'?suits:visors)[id][0];return '<i style="background:'+tint+';color:'+tint+'"></i>';}
 if(key==='color')return `<i style="background:${colors[id]};color:${colors[id]}"></i>`;
 if(key==='brows'&&id==='none')return 'Bez';
 return `<svg aria-hidden="true" viewBox="-35 -20 70 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><g ${key==='eyes'?'stroke="none"':''}>${feature(key,id)}</g></svg>`;
}
// All clothing and accessory paths use the same local origin at the neck.
export const anchors={neck:[100,170],chest:[131,211],crown:[100,6],left:[30,234],right:[170,234]};
const suits={violet:['#b77ad2','#8451a3'],ocean:['#7eafe5','#35558f'],moss:['#a8c277','#4a714e'],ember:['#ed9e7a','#9a4f55']};
const visors={violet:['#53326f','#281736','#f3b3ff'],night:['#394465','#151828','#abc1ff'],teal:['#2d6c6d','#163238','#a7f6de']};
const badges={ubd:'UBD',crow:'VRÁNA',moon:'☾',star:'★',bolt:'ϟ'};
export const defaultFace={base:'neutral',eyes:'round',color:'pink',brows:'none',mouth:'smile',suit:'violet',visor:'violet',patch:'ubd'};
const line='#291337';
let serial=0;
export function character(pet,emotion='',{palette=suits[pet.face.suit]||suits.violet,detail=''}={}){
 const id='r4'+(++serial), f=pet.face, angry=emotion==='hungry', asleep=emotion==='sleep';
 const eye=asleep?'asleep':emotion==='joy'?'arc':f.eyes;
 const brow=angry?'bold':f.brows, mouth=angry?'hungry':emotion==='joy'?'grin':emotion==='eat'?'wow':f.mouth;
 const glass=visors[f.visor]||visors.violet, badge=badges[f.patch]||badges.ubd;
 const at=key=>'translate('+anchors[key].join(' ')+')';
 return `<svg class="r4-pet" viewBox="0 0 200 306" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
 <defs>
 <radialGradient id="${id}glass" cx=".49" cy=".53" r=".56"><stop stop-color="${glass[0]}"/><stop offset=".74" stop-color="${glass[1]}"/><stop offset="1" stop-color="#150d23"/></radialGradient>
 <linearGradient id="${id}fabric" x2=".85" y2="1"><stop stop-color="${palette[0]}"/><stop offset="1" stop-color="${palette[1]}"/></linearGradient>
 <linearGradient id="${id}rim" x2=".3" y2="1"><stop stop-color="#d18fea"/><stop offset=".52" stop-color="#c985de"/><stop offset="1" stop-color="#cf80e1"/></linearGradient>
 </defs>
 <g data-layer="body" fill="#5d3379" stroke="${line}" stroke-width="5">
 <path d="M50 262Q26 271 32 291Q38 303 81 299Q97 298 96 277L91 260Z"/>
 <path d="M150 262Q174 271 168 291Q162 303 119 299Q103 298 104 277L109 260Z"/>
 <path d="M46 212Q45 173 100 165Q155 173 154 212V255H46Z"/></g>
 <g data-layer="clothing" transform="${at('neck')}" fill="url(#${id}fabric)" stroke="${line}" stroke-width="5">
 <path d="M-40 4Q-65 8 -89 45Q-98 68 -74 72L-32 55M40 4Q65 8 89 45Q98 68 74 72L32 55"/>
 <path d="M-39 1Q-61 7 -66 66Q-71 101 -39 105Q0 111 39 105Q71 101 66 66Q61 7 39 1Z"/>
 <path d="M0 20V96M-51 41H-34" stroke="#5d3377" stroke-width="3"/>
 ${detail}</g>
 <g data-layer="accessories" transform="${at('chest')}"><rect x="-19" y="-11" width="38" height="22" rx="5" fill="#342042" stroke="#553269" stroke-width="2"/><text fill="#f3d9ff" font-family="Arial" font-size="10" font-weight="bold" text-anchor="middle" y="4">${badge}</text></g>
 <g data-layer="hands" fill="url(#${id}fabric)" stroke="${line}" stroke-width="5"><circle transform="${at('left')}" r="17"/><circle transform="${at('right')}" r="17"/></g>
 <g class="r4-head"><g data-layer="helmet-back" style="display:none"><circle cx="100" cy="95" r="95" fill="#24132e"/><circle cx="100" cy="95" r="89" fill="url(#${id}fabric)" stroke="#b890d0" stroke-width="4"/><path d="M40 43Q29 88 43 127m117-84q11 45-3 84" fill="none" opacity=".55" stroke="#523366" stroke-width="6"/><path d="M70 128h60l-6 28H76z" fill="#2a1937" stroke="#b28dc6" stroke-width="3"/><path d="M85 140h30m-25 7h20" stroke="#9874af" stroke-width="2" stroke-linecap="round"/></g><g data-layer="helmet">
 <circle cx="100" cy="95" r="96" fill="#24132e"/><circle cx="100" cy="95" r="91" fill="#20132e" stroke="url(#${id}rim)" stroke-width="4.8"/>
 <circle cx="100" cy="95" r="80" fill="url(#${id}glass)" stroke="${glass[2]}" stroke-width="3.3"/>
 <path d="M35 70L37 65M43 57Q59 35 90 29" stroke="#e0b1f5" stroke-width="5.6" opacity=".36" fill="none"/>
 </g>
 <g data-layer="face" color="${colors[f.color]}" stroke="currentColor" fill="none">
 ${[-39,39].map((x,i)=>`<g transform="translate(${100+x} 102)">
  <g fill="currentColor" stroke="none" class="r4-eye">${eyes[eye]}</g>
  ${brow==='none'?'':`<path transform="translate(0 ${angry?-15:-22}) scale(${i?-1:1} 1)" d="${brows[brow]}" stroke-width="4"/>`}
  <path d="M-6 20H6" stroke="#c471a3" opacity=".8" stroke-width="4"/></g>`).join('')}
 <path transform="translate(100 128)" d="${mouths[mouth]}" stroke="#f7beff" stroke-width="6"/></g></g></svg>`;
}
