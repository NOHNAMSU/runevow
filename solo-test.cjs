const fs=require('fs'),assert=require('node:assert/strict');
const src=['kits','engine','duel'].map(k=>fs.readFileSync('client/'+k+'.js','utf8')).join('\n');
function test(){
 const hands=[[5],[0],[0,1],[3],[1],[2],[0,1,2],[4,4]];
 for(let id=0;id<8;id++){
  const g=newGame(id);
  const [a,b]=privateIds(id);
  assert.equal(sigils.length,25);
  offers(g);assert(privateIds(id).includes(g.options[3]));
  take(g,g.options[3]);advance(g,2);offers(g);
  assert(!g.relics.includes(g.options[3]));take(g,g.options[3]);assert.equal(g.stage,2);
  g.me.hand=hands[id];g.me.hp=16;
  g.picks=g.me.hand.map((_,i)=>i);g.plan=[0];g.special=true;
  const result=outcome(g);
  assert.deepEqual(result.a.triggers,[a,b]);assert.equal(result.a.passive,kits[id].passive);
  assert.equal(result.a.signature,kits[id].spell);
  const plain=magic({...g,relics:[]},g.me,g.picks);
  for(const key of ['hit','guard','heal','fall','pierce']){
   assert.equal(result.a[key],plain[key]+(sigils[a][3][key]||0)+(sigils[b][3][key]||0))
  }
  settle(g,result);assert.equal(g.charges,1);assert(!g.available);
  offers(g);assert.equal(g.options.length,3);
  begin(g,5,30);assert.equal(g.available,true);assert.equal(g.charges,2);assert(active(g,a)&&active(g,b));
 }
 console.log('All 8 heroes and 16 solo sigils: roll, stacking, consumption and reset passed')
}
new Function('assert',src+'\n('+test.toString()+')()')(assert);
