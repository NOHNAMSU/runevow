// Run: node balance.cjs 200 42  (matches per pair, seed)
const fs=require('node:fs');
const src=['kits','engine','duel'].map(k=>fs.readFileSync('client/'+k+'.js','utf8')).join('\n');
const test=()=>{
 const n=Number(process.argv[2]||100);
 let seed=Number(process.argv[3]||42);
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const masks=Array.from({length:31},(_,i)=>[0,1,2,3,4].filter(j=>(i+1)&1<<j)).filter(a=>a.length<=3);
 const stats=kits.map(()=>({wins:0,total:0,rounds:0,procs:0,ult:0,models:[0,0,0]}));
 const table=kits.map(()=>Array(8).fill(null));
 function ai(d,i,style){
  const g=d.view(i),p=g.me;
  const revealed=g.foe.hand[0];
  const incoming=p.fall+(revealed===0?7:revealed===1?2:revealed===2?2:4);
  const block=style===0?.66:style===1?1.1:.95;
  const delay=g.foe.hp<=6?.24:.68;
  let score=-Infinity,best;
  for(const cards of masks){
   if(cards.length>p.focus+1||g.plan.length&&!cards.includes(g.picks[0]))continue;
   const ids=g.plan.length?[g.picks[0],...cards.filter(x=>x!==g.picks[0])]:cards;
   const s=magic(g,p,ids);
   const base=s.hit*.79+s.pierce+s.fall*delay+block*Math.min(s.guard,incoming)+Math.min(s.heal,33-p.hp)*.94;
   const v=base-ids.length*.85+Math.random()*2+(s.hit+s.pierce>=g.foe.hp+2?2:0);
   if(v>score){score=v;best=ids}
  }
  if(!g.plan.length)return {data:[best[0]]};
  const k=kits[g.hero].power;
  const needed=(k.heal&&p.hp>30-k.heal)||k.guard&&incoming<k.guard;
  const opportunistic=!needed&&(g.turn>=2||k.fall>0)||p.hp<=12||g.foe.hp<10||g.turn>=5;
  const fireNow=process.argv[4]==='timed'?opportunistic:style===0||opportunistic;
  return {data:best,special:g.available&&fireNow}
 }
 let ties=0,rounds=0;
 for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){
  let wins=0;
  for(let k=0;k<n;k++){
   const pair=k%2?[b,a]:[a,b];
   const d=new Duel(pair),style=Math.floor(k/2)%3;
   while(d.phase!=='done'){
    const oldRound=d.round;
    const cast=d.phase==='cast';
    for(const i of [0,1]){
     const policy=process.argv[4]==='cross'&&i===1?Math.floor(k/6)%3:style;
     const cmd=d.phase==='reward'?{kind:'take',data:pick(d.options[i])}:{kind:'play',...ai(d,i,policy)};
     if(!d.act(i,{seq:d.seq,...cmd}))throw Error('invalid move')
    }
    if(cast)for(const i of [0,1]){
     const st=stats[pair[i]],s=d.last[i].a;
     if(s.passive)st.procs++;
     if(s.signature)st.ult++
    }
    if(oldRound!==d.round||d.phase==='done'){
     rounds++;if(d.winner===-1)ties++;
     for(const id of pair)stats[id].rounds++
    }
   }
   for(const id of pair)stats[id].total++;
   const winner=pair[d.winner];
   stats[winner].wins++;stats[winner].models[style]++;
   if(winner===a)wins++
  }
  table[a][b]=wins;table[b][a]=n-wins;
 }
 console.log({n,rounds,ties});
 stats.forEach((s,i)=>console.log(kits[i].name,(100*s.wins/s.total).toFixed(2), (s.procs/s.rounds).toFixed(2),(s.ult/s.rounds).toFixed(2),s.models.join('/'),table[i].map(v=>v===null?'--':(v*100/n).toFixed(1)).join(' ')))
};
new Function('require',src+'\n('+test.toString()+')()')(require);
