'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=['kits','engine','duel'].map(f=>fs.readFileSync('client/'+f+'.js','utf8')).join('\n');
const {Duel,damage,footprints,newGame,outcome,settle,neighbors}=new Function(source+
 '\nreturn {Duel,damage,footprints,newGame,outcome,settle,neighbors}')();
for(const [shape,size] of Object.entries({single:1,row:3,column:3,square:4})){
 for(const [i,area] of footprints[shape].entries()){
  assert.equal(new Set(area).size,size);
  assert(area.includes(i)&&area.every(c=>c>=0&&c<9));
  assert(neighbors[i].every(c=>neighbors[c].includes(i)));
 }
}
// Old save, before positions and carry-over were available.
const g=newGame(0);
delete g.me.pos;delete g.me.shield;delete g.tactic;delete g.enemyTactic;
g.me.hand[0]=1;g.foe.hand[0]=3;g.picks=[0];g.plan=[0];
settle(g,outcome(g));
assert.equal(g.me.pos,4);assert.equal(g.me.shield,3);
const support={guard:0,triggers:[],heal:0};
const strike={hit:0,pierce:2};
let hit=damage(g,g.me,support,strike,0);
assert.equal(hit.amount,2);assert.equal(hit.shield,1);
g.me.fall=15;g.me.source='012';
hit=damage(g,g.me,support,strike,0,3,4);
assert.equal(hit.meteor,7);assert.equal(hit.amount,6);
assert.equal(hit.blocked,3);
const d=new Duel([0,1]);
for(const p of d.fighters){
 p.hand=[1,2,0,3,4];p.fall=9;p.source='024'
}
const play=(seat,tactic={},data=[0])=>d.act(seat,{kind:'play',data,seq:d.seq,tactic});
assert(play(0)&&play(1));
for(const invalid of [{move:0},{move:9},{move:4},{move:'3'},{aim:9},{aim:null},null,[]]){
 assert.equal(play(0,invalid),false)
}
assert.equal(play(0,{move:3},[0,1,2]),false);
assert(play(0,{move:3,aim:1},[0,1]));
const hidden=d.view(1);
assert.deepEqual(hidden.tactic,{});
assert.equal(hidden.foe.pos,4);
assert.equal(hidden.orders,undefined);
assert(play(1,{move:5,aim:0}));
assert.equal(d.last[0].left.grazed,false);
assert.equal(d.last[0].right.grazed,true);
assert.equal(d.fighters[0].focus,1);
assert.equal(d.fighters[0].pos,3);
assert.deepEqual(d.last[1].left,d.last[0].right);
assert(play(0)&&play(1));
assert.equal(play(1,{move:4}),false);
d.timeout();
d.start();
assert(d.fighters.every(p=>p.pos===4&&p.shield===0));
console.log('Tactics, hidden orders, legal moves, shield carry, old saves and reset passed');
