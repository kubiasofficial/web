import {character} from './room404-art.mjs';
const sandwich=`<g stroke="#642e33" stroke-width="1.8" stroke-linejoin="round">
 <rect x="-28" y="6" width="56" height="10" rx="5" fill="#ffb355"/>
 <rect x="-30" y="-3" width="60" height="11" rx="5" fill="#ae4d35"/>
 <path d="M-31 -5L-28 1L-14 -1L0 6L14 -1L29 0L32 -6Z" fill="#abd456"/>
 <path d="M-29 -6Q-25 -22 0 -21Q24 -21 29 -6Z" fill="#ffca68"/>
 <path d="M-15 -12l4 -2m6 3l3 -2m10 -1l4 2" stroke="#fff1bc" stroke-width="3" stroke-linecap="round"/></g>`;
const cabinet=`<svg viewBox="0 0 220 316" aria-hidden="true">
 <defs><linearGradient id="fr-door" x2="1" y2=".6"><stop stop-color="#716a82"/><stop offset="1" stop-color="#343044"/></linearGradient></defs>
 <ellipse cx="106" cy="293" rx="105" ry="20" fill="#080611" opacity=".62"/>
 <g stroke="#a577b7" stroke-width="2.5">
 <path d="M37 18L60 2H191L207 17V264L189 286H42V267Z" fill="#292335"/>
 <rect x="27" y="13" width="163" height="265" rx="16" fill="#71577c"/>
 <defs><linearGradient id="r4-light" x2="0" y2="1"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#e79a76"/></linearGradient></defs>
 <rect x="36" y="22" width="145" height="248" rx="11" fill="url(#r4-light)"/>
 <path d="M42 96H176M42 162H176M42 218H176" stroke="#fff1be" stroke-width="7"/>
 <rect x="85" y="31" width="52" height="9" rx="4" fill="white" stroke="none"/>
 <g class="r4-drink-prop" transform="translate(98 107)">
  <path d="M-12-16h24l-4 31H-8Z" fill="#6457a0" stroke="#e9dbff" stroke-width="2"/>
  <path d="M-9-5H9L7 12H-7Z" fill="#8cdef6" stroke="none"/>
  <path d="M-13-16h26" stroke="#e9dbff" stroke-width="2" stroke-linecap="round"/>
 </g>
 <g class="r4-food" transform="translate(137 196)">${sandwich}</g>
 </g>
 <g class="r4-hinge">
 <g stroke="#a577b7" stroke-width="2.5">
 <rect class="r4-door" x="27" y="13" width="163" height="265" rx="16" fill="url(#fr-door)"/>
 <path d="M28 96H190M41 25V83M41 111V260" stroke="#9583a5" opacity=".63"/>
 </g>
 <path d="M166 48V78M166 122V167" stroke="#d7b4ee" stroke-width="6" stroke-linecap="round"/>
 <circle cx="67" cy="49" r="8" fill="#d78afa"/><circle cx="89" cy="48" r="4" fill="#ffc985"/>
 <g transform="translate(57 132) rotate(-8)"><rect width="58" height="44" rx="3" fill="#d7aaef"/><text x="29" y="17" font-size="11" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#32203a">NEŽRAT</text><text x="29" y="33" font-family="Arial" text-anchor="middle" font-size="10" fill="#32203a">UBD</text></g></g></svg>`;
const couch=`<svg viewBox="0 0 400 225" aria-hidden="true"><defs>
 <linearGradient id="plum-seat" x2="0" y2="1"><stop stop-color="#925c82"/><stop offset="1" stop-color="#714363"/></linearGradient></defs>
 <ellipse cx="197" cy="192" rx="193" ry="29" fill="#0c0812" opacity=".6"/>
 <path d="M55 164L44 195M349 164L360 195" stroke="#704963" stroke-width="15" stroke-linecap="round"/>
 <g stroke="#a87594" stroke-width="3">
 <rect x="22" y="12" width="356" height="146" rx="41" fill="#53324b"/>
 <rect x="51" y="34" width="146" height="103" rx="23" fill="#653c60"/>
 <rect x="203" y="34" width="146" height="103" rx="23" fill="#623957"/>
 <rect x="35" y="120" width="330" height="52" rx="12" fill="url(#plum-seat)"/>
 <path d="M245 100L260 83L287 94L300 82L316 85L326 123H252Z" fill="#685191" stroke="#bf94e5"/>
 <g fill="#724364" stroke-width="1.8"><rect x="14" y="85" width="42" height="95" rx="18"/><rect x="344" y="85" width="42" height="95" rx="18"/></g></g></svg>`;
export const sofaBack=`<svg class="r4-sofa-back" viewBox="0 0 400 225" aria-hidden="true">
 <ellipse cx="198" cy="197" rx="188" ry="22" fill="#0c0812" opacity=".58"/>
 <path d="M56 172l-7 29m300-29 7 29" stroke="#674356" stroke-width="15" stroke-linecap="round"/>
 <path d="M50 119V74q0-30 30-30h239q30 0 30 30v45" fill="#694562" stroke="#a57795" stroke-width="4"/>
 <rect x="22" y="95" width="356" height="88" rx="24" fill="#69445e" stroke="#b285a2" stroke-width="4"/>
 <path d="M46 111H354M59 159H342" stroke="#98718d" stroke-width="2" opacity=".62"/><path d="M36 140v18m329-18v18" stroke="#53364c" stroke-width="5" stroke-linecap="round"/>
 </svg>`;
const arcade=`<svg viewBox="0 0 180 140" aria-hidden="true">
 <ellipse cx="90" cy="136" rx="87" ry="4" fill="#120b1a" opacity=".72"/>
 <path d="M25 117h9l-3 17h-6zM146 117h9v17h-6z" fill="#342638" stroke="#975f73" stroke-width="1.5"/>
 <path d="M84 72h12v10h19v5H65v-5h19z" fill="#4a3650" stroke="#976fad" stroke-width="1.5"/>
 <g stroke="#976fad" stroke-width="2"><rect class="r4-arcade-old-frame" x="28" y="4" width="124" height="74" rx="7" fill="#2b213a"/>
 <rect class="r4-screen" x="35" y="11" width="110" height="57" rx="4" fill="#261c48" stroke="#6b4999" stroke-width="1"/>
 <rect x="17" y="86" width="146" height="36" rx="6" fill="#48334b" stroke="#775174"/>
 <path d="M90 86V119M48 102H61M119 102H132"/></g>
 <path class="r4-arcade-old-frame" d="M39 17H141M39 25H141M39 33H141M39 41H141M39 49H141M39 57H141" stroke="#b37ee9" opacity=".13"/>
 <text class="r4-arcade-old-frame" x="90" y="44" text-anchor="middle" font-size="11" font-family="Arial" font-weight="bold" fill="#d9b4f8">UBD ARCADE</text>
 <g class="r4-game" fill="#fff"><rect x="36" y="12" width="108" height="55" rx="4" fill="#553ab5"/>
 <path d="M90 13V66" stroke="#cda9ff" stroke-width="2" stroke-dasharray="3 4"/>
 <rect x="43" y="22" width="4" height="18" fill="#83fff1"/><rect x="133" y="38" width="4" height="18" fill="#ffc2ef"/>
 <circle cx="52" cy="31" r="4"/></g>
 <g class="r4-pad"><path d="M70 91Q75 71 81 71H99Q106 71 110 91Q114 106 101 96L96 93H84L77 98Q67 104 70 91Z" stroke="#e0b0fb" stroke-width="1.5" fill="#a16cc1"/>
 <path d="M78 82H87M82.5 77V87" stroke="#412250" stroke-width="2"/><circle cx="99" cy="80" r="2" fill="#412250"/><circle cx="103" cy="85" r="2" fill="#412250"/></g></svg>`;

export const skins={slate:cabinet,plum:couch,arcade};
export const floor=`<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path stroke="#b085d1" stroke-width="1" opacity=".18" fill="none" d="M0 29H1000M0 70H1000M0 120H1000M0 184H1000 ${Array.from({length:15},(_,i)=>'M'+(500+(i-7)*83)+' 0L'+(500+(i-7)*202)+' 200').join(' ')}"/></svg>`;
export function selfie(pet){
 return `<div class="r4-selfie" role="img" aria-label="Hladový Ústaváček u prázdné lednice drží ceduli TY HOVADO, MÁM HLAD.">
 <div class="r4-tiles">${floor}</div>
 <div class="r4-back-sofa">${couch.replaceAll('plum-seat','selfie-seat')}</div>
 <svg class="r4-open" viewBox="0 0 300 400" aria-hidden="true">
 <defs><radialGradient id="warm" cx=".5" cy=".2" r="1"><stop stop-color="#ffce96"/><stop offset="1" stop-color="#a56c76"/></radialGradient></defs>
 <path fill="#4a3457" stroke="#896495" stroke-width="3" d="M25 51L173 37Q195 37 195 58V346L17 332Q5 332 5 314V72Q5 53 25 51Z"/>
 <path fill="url(#warm)" d="M18 82L181 71V330L18 317Z"/>
 <path fill="#ffc692" d="M18 82L181 71V101L54 108ZM18 317L56 295L181 302V330Z"/>
 <path fill="#fff6da" d="M70 88L132 84L139 94L80 96Z"/>
 <path stroke="#774455" fill="none" opacity=".55" stroke-width="3" d="M18 82L54 108V295L18 317M54 108L180 101M25 171H180M25 244L180 246"/>
 <path d="M26 166L182 162M26 237L181 239" stroke="#ffe0bd" stroke-width="9"/>
 <path d="M184 75L258 13Q283 0 284 24V367Q284 395 257 381L183 344Z" fill="#cf9fab" stroke="#593864" stroke-width="9"/>
 <path d="M199 82L260 38V357L199 328Z" fill="#8b648d"/>
 <path fill="#bd8bae" stroke="#f1bdd1" stroke-width="2" d="M181 133L245 110V149L181 166ZM181 241L245 256V297L181 272Z"/>
 <path fill="#ac5a27" d="M112 233l6 -6 9 6z"/><circle cx="131" cy="232" r="2" fill="#bf773c"/></svg>
 <div class="r4-closeup">${character(pet,'hungry')}</div>
 <div class="r4-sign">TY HOVADO,<br>MÁM HLAD.</div><div class="r4-mitt"></div></div>`;
}
