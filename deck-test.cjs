'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const code=['kits','engine','duel'].map(name=>fs.readFileSync('client/'+name+'.js','utf8')).join('\n');
const {newGame,advance,Duel,validDeck}=new Function(code+'\nreturn {newGame,advance,Duel,validDeck}')();
function counts(p){
 const all=[...p.hand,...p.deck,...p.used];
 assert.equal(all.length,18);
 return Array.from({length:6},(_,i)=>all.filter(n=>n===i).length);
}
let tested=0;
for(let index=0;index<4096;index++){
 const d=Array.from({length:6},(_,j)=>2+((index>>(2*j))&3));
 const legal=d.reduce((a,b)=>a+b)===18;
 assert.equal(validDeck(d),legal);
 if(!legal)continue;
 const game=newGame(tested%8,d);
 assert.deepEqual(counts(game.me),d);
 game.nextHp=26;advance(game,2);
 assert.deepEqual(counts(game.me),d);
 const decks=[d,[...d].reverse()];
 const match=new Duel([0,7],decks);
 for(let turn=0;match.phase!=='done'&&turn<200;turn++){
  for(const i of [0,1]){
   const view=match.view(i);
   assert.deepEqual(counts(view.me),decks[i]);
   assert.equal(view.builds,undefined);
   assert.deepEqual(Object.keys(view.foe.deck),['length']);
   assert(view.foe.hand.length<=1)
  }
  match.timeout()
 }
 assert.equal(match.phase,'done');
 assert(match.score.includes(2));
 tested++
}
assert.equal(tested,336);
for(const bad of [[],null,{},[1,5,3,3,3,3],[6,2,2,2,3,3],[3.5,2.5,3,3,3,3],['3',3,3,3,3,3]])assert(!validDeck(bad));
console.log('336 builds passed solo, best-of-three, deck privacy and validation checks');
