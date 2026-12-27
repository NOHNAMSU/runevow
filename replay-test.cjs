'use strict';
const assert=require('node:assert/strict');
const createCombat=require('./engine');

// Test input only. Live matches continue to use the server's own draw source.
function simulate(seed,restore){
 let state=seed;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const {Duel}=createCombat(random);
 let duel=new Duel([seed%8,(seed>>>3)%8]);
 const log=[];
 for(let i=0;i<200&&duel.phase!=='done';i++){
  const seq=duel.seq;
  const cast=duel.phase==='cast';
  const commands=[0,1].map(seat=>{
   const v=duel.view(seat);
   if(v.step==='reward')return {seq,kind:'take',data:v.options[seed%3]};
   const data=cast?v.picks.slice():[(seed+i+seat)%5];
   if(cast&&v.me.focus)data.push((data[0]+1)%5);
   return {seq,kind:'play',data,special:cast&&v.available&&i>=3}
  });
  assert(duel.act(0,commands[0]));
  assert.equal(duel.act(0,commands[0]),false);
  if(restore)duel=Duel.restore(JSON.parse(JSON.stringify(duel)));
  assert(duel.act(1,commands[1]));
  if(cast)log.push(duel.last[0])
 }
 assert.equal(duel.phase,'done');
 return JSON.stringify([log,duel.score,duel.fighters,state]);
}
for(let seed=1;seed<=1000;seed++){
 assert.equal(simulate(seed,false),simulate(seed,true),'mismatched replay '+seed)
}
console.log('1,000 seeded series matched across JSON restore and repeated submissions');
