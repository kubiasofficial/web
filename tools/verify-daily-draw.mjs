import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../daily-draw.js',import.meta.url),'utf8');
const {pick}=runInNewContext(src+'\nDailyDraw');
const keys=['daniel','nathaniel','vincent','elijah','katie','scarlett'];
const directory=list=>Object.fromEntries(list.map(key=>[key,{player:key}]));
const regular=directory(keys),reversed=directory([...keys].reverse());
assert.equal(pick({},Date.now()),null);
const titles=new Map(),lines=new Set(),last=new Map(),lastMember=new Map();
for(let i=0;i<3653;i++){
 const t=Date.UTC(2026,0,i+1,12),draw=pick(regular,t);
 assert.deepEqual(draw,pick(reversed,t));
 assert.ok(draw.title.trim()&&draw.line.trim());
 if(lastMember.has(draw.key))assert.equal(i-lastMember.get(draw.key),6);
 lastMember.set(draw.key,i);
 if(last.has(draw.title))assert.ok(i-last.get(draw.title)>60);
 last.set(draw.title,i);
 titles.set(draw.title,draw.line);
 lines.add(draw.line);
}
assert.equal(titles.size,100);
assert.equal(lines.size,100);
assert.equal(lastMember.size,6);
for(const midnight of ['2026-03-28T23:00Z','2026-03-29T22:00Z','2026-10-24T22:00Z','2026-10-25T23:00Z']){
 const t=Date.parse(midnight);
 const result=pick(regular,t);
 assert.equal(pick(regular,t-1).day+1,result.day);
 assert.deepEqual(pick(regular,t+22*3600000),result);
}
console.log('PASS 3653 days, 100 titles and lines, six-member rotation, shared result, Prague midnight and DST');
