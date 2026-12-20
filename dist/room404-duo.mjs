
import {character} from './room404-art.mjs';
import {skins} from './room404-props.mjs';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
function sitting(pet){
 const art=character(pet,'joy').replace('<svg class=', '<svg width="200" height="306" class=');
 // Raise the boots and bend the legs in the seated portrait. The room sprites are untouched.
 return art.replace(/(<g data-layer="body"[^>]+>\s*)(<path[^>]+\/>\s*<path[^>]+\/>)/,
  '$1<g transform="translate(0 26) scale(1 .86)">$2</g>');
}
export function portrait(self,friend){
 const sofa=skins.plum.replace('<svg ', '<svg width="760" height="427.5" ');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">'+
 '<defs><linearGradient id="photo-wall" x2="0" y2="1"><stop stop-color="#332844"/><stop offset="1" stop-color="#17121f"/></linearGradient><radialGradient id="photo-halo"><stop stop-color="#ab6e8f" stop-opacity=".55"/><stop offset="1" stop-color="#ab6e8f" stop-opacity="0"/></radialGradient></defs>'+
 '<rect width="1200" height="800" fill="#784c6d"/><rect x="14" y="14" width="1172" height="772" rx="8" fill="url(#photo-wall)"/>'+
 '<ellipse cx="650" cy="292" rx="580" ry="385" fill="url(#photo-halo)"/>'+
 '<path d="M75 542H1125V676H75Z" fill="#2a2029"/><path d="M75 542H1125" stroke="#a57a84" stroke-width="3"/>'+
 '<rect x="423" y="123" width="354" height="195" rx="13" fill="#202238" stroke="#bf969f" stroke-width="4"/><circle cx="693" cy="175" r="22" fill="#ebc28b"/>'+
 '<path d="M425 296l78-54 59 27 76-57 71 52 66-22v72H425Z" fill="#4a3e59"/><path d="M601 126V313" stroke="#30273b" stroke-width="8"/>'+
 '<path d="M479 167h3m38 20h3m96-34h3m125 46h3m-108 0h3m-93 12h3" stroke="#e4cadf" stroke-width="4" stroke-linecap="round"/>'+
 '<rect x="955" y="231" width="54" height="13" rx="5" fill="#eac08b"/><path d="M966 247l-25 64h86l-27-64" fill="#ead1a0" opacity=".14"/>'+
 '<g transform="translate(220 305)">'+sofa+'</g>'+
 '<g transform="translate(332 244) scale(1.11)">'+sitting(self)+'</g><g transform="translate(646 244) scale(1.11)">'+sitting(friend)+'</g>'+
 '<path d="M113 674H1087" stroke="#af7f9d" stroke-width="2"/>'+
 '<g text-anchor="middle" font-family="Arial, Helvetica, sans-serif"><text x="600" y="84" font-size="26" fill="#f3cfaa" letter-spacing="7" font-weight="bold">POKOJ 404</text>'+
 '<text x="600" y="728" font-size="30" fill="#f5dcf1" font-weight="bold">'+esc(self.name)+' · '+esc(friend.name)+'</text>'+
 '<text x="600" y="761" font-size="15" fill="#d0a6bf" letter-spacing="4">ÚSTAV BEZ DOZORU</text></g></svg>';
}
export async function makePhoto(self,friend){
 const source='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portrait(self,friend));
 const bitmap=new Image();
 bitmap.src=source;
 await bitmap.decode();
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=800;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('PNG není v tomto prohlížeči dostupné.');
 ctx.drawImage(bitmap,0,0);
 const png=canvas.toDataURL('image/png');
 if(!png.startsWith('data:image/png;base64,'))throw Error('PNG se nepodařilo vytvořit.');
 return png;
}
