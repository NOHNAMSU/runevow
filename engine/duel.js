'use strict';
function createDuelClass({kits,pick,position,legalOrder,resolvePair,applyHit,fighter,fog,active,magic,selectCard}){
// The server resolves both players' actions and exposes a separate view per seat.
class Duel {
 static restore(snapshot){
  return Object.assign(Object.create(Duel.prototype),{builds:[]},snapshot)
 }
 constructor(faces=[0,2],builds=[]){
  this.builds=builds.map(d=>d.slice());
  this.faces=faces.slice();
  this.score=[0,0];this.relics=[[],[]];this.round=0;this.seq=0;
  this.start();
 }
 start(){
  this.charges=this.faces.map(id=>kits[id].limit);
  this.available=[true,true];
  this.round++;
  this.fighters=this.faces.map((_,i)=>fighter(0,30,false,this.builds[i]));
  this.spent=[[],[]];this.turn=1;this.log=[[],[]];this.first=[null,null];
  this.step('open');
 }
 step(phase){
  this.orders=[{},{}];this.special=[false,false];
  this.phase=phase;this.seq++;this.locked=[null,null]
 }
 view(i){
  const j=1-i,p=this.fighters[j];
  const revealed=this.phase==='cast';
  const visible=revealed?[p.hand[this.first[j]]]:[];
  return {
   online:true,phase:'battle',stage:0,turn:this.turn,round:this.round,
   hero:this.faces[i],rival:this.faces[j],charges:this.charges[i],available:this.available[i],
   rivalCharges:this.charges[j],rivalAvailable:this.available[j],special:this.special[i],
   me:this.fighters[i],tactic:this.orders?.[i]||{},foe:{id:8,pos:position(p),shield:p.shield||0,hp:p.hp,fall:p.fall,source:p.source,focus:p.focus,hand:visible,deck:{length:p.deck.length}},
   picks:revealed?[this.first[i]]:[],plan:revealed?[0]:[],
   relics:this.relics[i],opposing:this.relics[j],spent:this.spent[i],log:this.log[i],
   score:[this.score[i],this.score[j]],step:this.phase,seq:this.seq,
   canRoll:this.phase==='reward'&&this.roll===i,options:this.phase==='reward'?this.options[i]:[],
   result:this.winner===-1?'무승부':this.winner===i?'승리':'패배'
  }
 }
 act(i,{seq,kind,data,special=false,tactic={}}){
  if(seq!==this.seq||this.locked[i]!==null||this.phase==='done')return false;
  if(typeof special!=='boolean'||special&&(!this.available[i]||kind!=='play'||this.phase!=='cast'))return false;
  const p=this.fighters[i];
  if(kind==='swap'&&this.phase==='open'&&this.turn===1&&active(this.view(i),6)&&Number.isInteger(data)&&data>=0&&data<5){
   selectCard({...this.view(i),swap:true},data);return 'private'
  }
  if(this.phase==='reward'){
   if(!this.options[i].includes(data))return false;
   if(kind==='roll'&&this.roll===i){
    const choices=[0,1,2].map(n=>n+3*Math.floor(data/3)).filter(n=>n!==data&&!this.relics[i].includes(n));
    this.options[i][this.options[i].indexOf(data)]=pick(choices);this.roll=-1;return 'private'
   }
   if(kind!=='take')return false;
  }else{
   if(kind!=='play'||!Array.isArray(data)||!data.length||data.length>p.focus+1||
    new Set(data).size!==data.length||data.some(n=>!Number.isInteger(n)||n<0||n>4))return false;
   if(this.phase==='open'?data.length!==1:data[0]!==this.first[i])return false;
  }
  if(this.phase==='cast'){
   if(!legalOrder(p,this.fighters[1-i],tactic,data.length))return false;
   this.orders??=[{},{}];
   this.orders[i]={move:tactic.move,aim:tactic.aim}
  }
  this.special[i]=special;
  this.locked[i]=data;
  if(this.locked.includes(null))return 'wait';
  if(this.phase==='open'){
   this.first=this.locked.map(x=>x[0]);this.step('cast')
  }else if(this.phase==='cast')this.resolve();
  else {
   this.relics.forEach((a,j)=>a.push(this.locked[j]));
   this.start()
  }
  return 'both'
 }
 timeout(){
  for(const i of [0,1]){
   if(this.locked[i]!==null)continue;
   const reward=this.phase==='reward';
   const status=this.act(i,{seq:this.seq,kind:reward?'take':'play',
    data:reward?this.options[i][0]:[this.phase==='open'?0:this.first[i]]});
   if(status==='both')break
  }
 }
 resolve(){
  const views=[this.view(0),this.view(1)];
  const skills=views.map((v,i)=>magic(v,v.me,this.locked[i]));
  const pair=resolvePair(...views,...skills,...this.orders);
  const hits=[pair.left,pair.right];
  for(const i of [0,1]){
   const p=this.fighters[i],j=1-i;
   if(skills[i].passive)this.charges[i]--;
   if(skills[i].signature)this.available[i]=false;
   this.log[i].unshift({turn:this.turn,fog:fog(this),a:skills[i],b:skills[j],left:hits[i],right:hits[j]});
   this.spent[i].push(...skills[i].triggers);
   applyHit(p,hits[i],skills[j],this.locked[i],skills[i]);
  }
  this.last=this.log.map(entries=>entries[0]);
  this.first=[null,null];
  const [a,b]=hits.map(h=>h.hp);
  if(Math.min(a,b)>0){this.turn++;this.step('open');return}
  this.winner=a===b?-1:a>b?0:1;
  if(this.winner===-1){this.start();return}
  if(++this.score[this.winner]===2){this.step('done');return}
  this.roll=1-this.winner;
  const pool=[0,3,6].map(base=>pick([0,1,2].map(n=>base+n).filter(n=>this.relics.every(a=>!a.includes(n)))));
  this.options=[pool.slice(),pool.slice()];this.step('reward')
 }
}

return Duel;
}
if(typeof module!=='undefined')module.exports=createDuelClass;
