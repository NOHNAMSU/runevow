const fs=require('node:fs');
const assert=require('node:assert/strict');
const src=['kits','engine','duel'].map(k=>fs.readFileSync('client/'+k+'.js','utf8')).join('\n');
function test(){
 const moves=[[5],[0],[0,1],[3],[1],[2],[0,1,2],[4,4]];
 for(let id=0;id<8;id++){
  const d=new Duel([id,7-id]),p=d.fighters[0];
  const move=moves[id];
  p.hand=[...move,0,1,2,3].slice(0,5);
  const data=move.map((_,i)=>i);
  if(id===3)p.hp=16;
  function act(i,data,special=false){return d.act(i,{seq:d.seq,kind:'play',data,special})}
  assert(!act(0,[0],true));
  assert(act(0,[0]));assert(act(1,[0]));
  const v=d.view(0),s=magic(v,p===v.me?p:v.me,data);
  assert.equal(s.passive,kits[id].passive);
  assert.equal(magic({...v,charges:0},p,data).passive,undefined);
  const preview=magic({...v,special:true},p,data);
  assert(act(0,data,true));assert(!d.view(1).special);
  assert(act(1,[0]));
  assert.deepEqual(d.last[0].a,preview);assert.equal(d.charges[0],1);assert.equal(d.available[0],false);
  assert.equal(d.last[1].b.signature,kits[id].spell);
  for(const key of Object.keys(kits[id].power))assert.equal(preview[key],s[key]+kits[id].power[key]);
  assert(act(0,[0])&&act(1,[0]));assert(!act(0,[0],true));
  d.start();assert.equal(d.charges[0],2);assert(d.available[0]);
  assert(act(0,[0])&&act(1,[0]));d.timeout();assert(d.available[0]);
  assert(!d.last[0].a.signature)
 }
 console.log('8 kits: passive caps, previews, privacy, one use, timeouts and resets passed')
}
new Function('assert',src+'\n('+test.toString()+')()')(assert);
