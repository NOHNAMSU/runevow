'use strict';
function createRules({kits,empower},random=Math.random){
const spells={
  '0':['화염구',5], '1':['돌벽',0,7], '2':['사신의 손',0,0,3],
  '00':['화염창',8], '01':['용암 갑옷',4,5], '02':['혼불',3,0,3],
  '11':['성채',0,12], '12':['묘비',0,5,2], '22':['조문',0,0,4,2],
  '000':['태양 폭발',12], '001':['불타는 암석',8,3], '002':['화장',5,0,4],
  '011':['화산 요새',4,9], '012':['메테오',2,0,0,0,15], '022':['영혼 소각',2,0,5,2],
  '111':['산맥',0,17], '112':['왕릉',0,10,3], '122':['망자의 파수',0,6,4,1],
  '222':['죽음의 선고',0,0,8]
};

// 일반 피해, 보호막, 관통, 회복, 다음 턴 피해 순서
Object.assign(spells,{
 '3':['슬라네의 샘',0,0,0,4], '4':['밀물',2,3], '5':['루의 창',2,0,2],
 '03':['불새',5,0,0,3], '04':['증기 폭발',3,0,0,0,7], '05':['태양창',5,0,2],
 '13':['이끼 성벽',0,7,0,3], '14':['방파제',3,7], '15':['수정 방패',1,5,2],
 '23':['윤회',0,0,3,4], '24':['익사자의 노래',0,0,2,0,7], '25':['일식',0,0,6],
 '33':['푸른 숨',0,0,0,7], '34':['샘의 수호',2,4,0,3], '35':['새벽의 축복',2,0,2,3],
 '44':['해일',1,4,0,0,6], '45':['수평선',3,0,2,0,4], '55':['쌍광창',4,0,3],
 '003':['봉화',8,0,0,4], '004':['불비',4,0,0,0,11], '005':['작열하는 창',8,0,3],
 '013':['화산의 심장',4,5,0,4], '014':['용암섬',5,6,0,0,3], '015':['태양 성벽',5,4,2],
 '023':['잿더미의 꽃',3,0,4,4], '024':['불타는 난파선',2,0,3,0,9], '025':['흑점',4,0,6],
 '033':['불사조의 둥지',4,0,0,7], '034':['온천',4,4,0,4,2], '035':['여름의 맹세',6,0,2,3],
 '044':['끓는 바다',5,3,0,0,6], '045':['붉은 수평선',4,0,3,0,6], '055':['백야',6,0,5],
 '113':['고대의 뿌리',0,11,0,4], '114':['해안 요새',3,10,0,0,2], '115':['석영 첨탑',2,9,2],
 '123':['무덤의 새싹',0,6,3,4], '124':['침몰한 왕국',0,6,3,0,6], '125':['영혼의 거울',0,6,5],
 '133':['참나무 대성당',0,6,0,7], '134':['숲의 호수',2,7,0,4], '135':['황금 가지',0,5,3,4],
 '144':['바다의 절벽',2,7,0,0,5], '145':['등대',3,5,2,0,3], '155':['분광석',3,4,4],
 '223':['영혼 수확',0,0,5,5], '224':['망자의 물결',0,0,4,0,8], '225':['황혼의 심판',2,0,7],
 '233':['환생',0,0,3,7], '234':['저승의 강',0,3,3,3,4], '235':['명계의 새벽',1,0,5,4],
 '244':['심해의 손',0,4,3,0,6], '245':['유령선',2,0,4,0,6], '255':['마지막 햇살',3,0,6],
 '333':['불멸의 숲',0,0,0,10], '334':['생명의 강',0,4,0,7,2], '335':['봄의 귀환',1,0,3,6],
 '344':['해초의 결계',0,6,0,4,4], '345':['티르 나 노이',2,3,2,4,2], '355':['빛의 정원',3,0,4,4],
 '444':['리르의 폭풍',0,5,0,0,10], '445':['물보라 창',2,3,3,0,6], '455':['금빛 파도',3,0,4,0,5],
 '555':['고리아스의 창',5,0,6]
});
const runes=['불','돌','죽음','생명','파도','빛'];
const sigils=[
 ['재의 혀','처음 불 한 장을 시전할 때 피해 +3', 'fire'],
 ['조종','처음 죽음 한 장을 시전할 때 관통 +2','skull'],
 ['별똥의 꼬리','첫 메테오의 즉시 피해 −2, 낙하 피해 +4','star'],
 ['이끼 갑옷','처음 돌을 공개한 턴에 보호막 +3','shield'],
 ['묘지기','처음 받은 관통 피해를 최대 3 줄입니다.','skull'],
 ['하늘 받침','첫 운석 또는 파도 예약 피해가 도착할 때 보호막 +5','shield'],
 ['두 번째 이름','첫 턴 공개 전, 원하는 룬 한 장을 한 번 교환할 수 있습니다.','undo'],
 ['잔향','처음 두 장을 시전한 뒤 집중을 가득 채웁니다.','star'],
 ['조각가','처음 돌 한 장을 시전하면 그 돌을 손으로 돌려받습니다.','stone']
];
// Each pair upgrades the first passive proc or the signature once per encounter.
// Keep legacy sigil ids 0–8 intact for existing saves and multiplayer.
const personal=[
 [['서광의 방패','shield',{pierce:2,guard:1}],['성배의 빛','star',{heal:3}]],
 [['잿불 씨앗','fire',{fall:4}],['불꽃 심장','fire',{hit:3}]],
 [['매의 눈','star',{pierce:2}],['산들바람','stone',{guard:2,heal:1}]],
 [['핏빛 맹세','skull',{heal:3,guard:1}],['가시 갑주','shield',{guard:4}]],
 [['맥동하는 암반','stone',{guard:3}],['대지 균열','stone',{fall:5}]],
 [['밤의 날개','skull',{pierce:1,heal:1}],['까마귀 떼','skull',{pierce:2}]],
 [['망자의 군단','skull',{fall:4}],['왕관의 대가','shield',{heal:2,guard:2}]],
 [['운명의 균열','star',{pierce:2}],['일식의 장막','shield',{guard:3,hit:1}]]
];
const personalBase=sigils.length;
const privateIds=id=>personal[id]?[personalBase+id*2,personalBase+id*2+1]:[];
personal.forEach((pair,id)=>pair.forEach(([name,icon,effect],branch)=>{
 const skills=['피해','보호막','관통','회복','다음 턴 피해'];
 const text=['hit','guard','pierce','heal','fall'].map((k,n)=>effect[k]?skills[n]+' +'+effect[k]:'').filter(Boolean).join(' · ');
 const trigger=branch?kits[id].spell+' 시전 시':kits[id].passive+' 첫 발동 시';
 sigils.push([name,trigger+' '+text,icon,effect]);
}));
const enemies=[
 ['방랑 각인사',30,0,'여섯 룬을 다루는 순례자'],
 ['잿불의 망령',17,0,'불을 선호합니다. 돌로 막고 반격하세요.'],
 ['가시 사냥꾼',19,2,'보호막을 무시하는 죽음을 즐겨 씁니다.'],
 ['적철 기사',24,0,'강한 불 주문으로 몰아붙입니다.'],
 ['돌무덤 파수꾼',21,1,'돌을 자주 씁니다. 관통으로 공략하세요.'],
 ['까마귀 마녀',21,2,'죽음으로 체력을 회복하며 버팁니다.'],
 ['이름 없는 왕',24,0,'직전 결투에서 가장 많이 공개한 룬을 선호합니다.'],
 ['발로르의 눈',30,0,'3턴마다 마안 피해 12. 돌을 먼저 공개하고 죽음을 더하면 반사합니다.'],
 ['맞은편 각인사',30,0,'친구 대전']
];
const zones=['잿빛 해안','안개의 갈림길','돌무덤','검은 숲','잊힌 왕좌','발로르의 심연'];
const recipe=(p,ids)=>ids.map(i=>p.hand[i]).sort().join('');
const pick=a=>a[Math.floor(random()*a.length)];
function draw(p){
 if(!p.deck.length){p.deck=p.used;p.used=[]}
 return p.deck.splice(Math.floor(random()*p.deck.length),1)[0];
}
const balanced=[3,3,3,3,3,3];
function validDeck(d){
 return Array.isArray(d)&&d.length===6&&d.every(n=>Number.isInteger(n)&&n>=2&&n<=5)&&d.reduce((a,b)=>a+b,0)===18;
}
// Delayed spells use simultaneous aim and movement on two independent 3x3 boards.
const cells=Array.from({length:9},(_,i)=>i);
const position=p=>p.pos??4;
const neighbors=cells.map(a=>cells.filter(b=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1));
const footprints={
 row:cells.map(a=>cells.filter(b=>Math.floor(a/3)===Math.floor(b/3))),
 column:cells.map(a=>cells.filter(b=>a%3===b%3)),
 square:cells.map(a=>{
  const origin=Math.min(1,a%3)+3*Math.min(1,Math.floor(a/3));
  return [origin,origin+1,origin+3,origin+4]
 }),
 single:cells.map(a=>[a])
};
function attackShape(p){
 const key=p.source||'';
 if(key==='012'||key==='444')return 'square';
 if(key.includes('2'))return 'column';
 return key.includes('4')?'row':'single';
}
function legalOrder(p,foe,order,count){
 if(!order||typeof order!=='object'||Array.isArray(order))return false;
 const {move,aim}=order;
 if(aim!==undefined&&(!foe.fall||!cells.includes(aim)))return false;
 return move===undefined||!!p.fall&&neighbors[position(p)].includes(move)&&count<=p.focus
}
function runeLimit(g){return g.me.focus+1-Number(g.tactic?.move!=null)}
function predictOrder(p,foe,count){
 const result={};
 if(p.fall>0&&count<=p.focus&&random()<.56)result.move=pick(neighbors[position(p)]);
 if(foe.fall){
  // Evaluate coverage of plausible moves without inspecting the player's choice.
  const pos=position(foe),near=neighbors[pos];
  const areas=footprints[attackShape(foe)];
  const scored=areas.map(area=>Number(area.includes(pos))*.48+
   .52*near.filter(n=>area.includes(n)).length/near.length);
  const best=Math.max(...scored);
  result.aim=random()<.2?pick(near):pick(cells.filter(i=>scored[i]===best))
 }
 return result
}
function resolvePair(g1,g2,a,b,one={},two={}){
 const reflect=!g1.online&&eye(g1);
 return {
  left:damage(g1,g1.me,a,b,reflect&&!a.reflect?12:0,one.move,two.aim),
  right:damage(g2,g1.online?g2.me:g1.foe,b,a,reflect&&a.reflect?12:0,two.move,one.aim)
 }
}
function applyHit(p,result,other,ids,own){
 p.hp=result.hp;p.fall=other.fall;p.source=other.key;
 p.pos=result.pos;p.shield=result.shield;
 if(result.moved)p.focus--;
 spend(p,ids,own)
}

function fighter(id,hp,first,counts){
 const p={id,hp:hp??enemies[id][1],focus:2,fall:0,pos:4,shield:0,hand:[],deck:[0,1,2,3,5,4,0,1,2,3,4,5,0,1,2,3,4,5],used:[]};
 if(validDeck(counts))p.deck=counts.flatMap((n,i)=>Array(n).fill(i));
 else if(first)p.hand=p.deck.splice(0,5);
 while(p.hand.length<5)p.hand.push(draw(p));
 return p;
}
function begin(g,id,hp){
 if(kits[g.hero])resetPowers(g);
 const pref=g.counts?g.counts.indexOf(Math.max(...g.counts)):0;
 Object.assign(g,{me:fighter(0,hp,g.stage===0,g.build),foe:fighter(id),pref:id===6?pref:enemies[id][2],
  entry:hp,tactic:{},enemyTactic:{},turn:1,phase:'battle',picks:[],plan:[],counts:runes.map(()=>0),spent:[],log:[],swap:false});
 return g;
}
function resetPowers(g){
 Object.assign(g,{charges:kits[g.hero].limit,available:true,special:false})
}
function newGame(hero,build){return begin({hero,build,stage:0,relics:[],reroll:0,wins:0,history:[]},1,30)}
const fog=g=>Math.max(0,g.turn-6)*2;
const eye=g=>g.foe.id===7&&g.turn%3===0;
const active=(g,i)=>g.relics.includes(i)&&!g.spent.includes(i);
function magic(g,p,ids){
 const key=recipe(p,ids);
 const [name,hit,guard=0,pierce=0,heal=0,fall=0]=spells[key];
 const s={key,name,hit,guard,pierce,heal,fall,triggers:[]};
 if(p!==g.me)return s;
 function trigger(i,condition){
  if(!condition||!active(g,i))return false;
  s.triggers.push(i);return true;
 }
 if(trigger(0,key==='0'))s.hit+=3;
 if(trigger(1,key==='2'))s.pierce+=2;
 if(trigger(2,key==='012')){s.hit-=2;s.fall+=4}
 if(trigger(3,p.hand[ids[0]]===1))s.guard+=3;
 if(trigger(5,p.fall))s.guard+=5;
 trigger(7,ids.length===2);
 trigger(8,key==='1');
 s.reflect=eye(g)&&p.hand[ids[0]]===1&&key.includes('2');
 if(!kits[g.hero])return s;
 empower(g,p,s);
 if(!g.online){
  const [passive,signature]=privateIds(g.hero);
  for(const id of [passive,signature]){
   if(trigger(id,id===passive?s.passive:s.signature)){
    for(const [key,n] of Object.entries(sigils[id][3]))s[key]+=n
   }
  }
 }
 return s;
}
// The AI commits before seeing any private choices.
function planTurn(g){
 const p=g.foe;
 let best=-Infinity;
 for(let mask=1;mask<32;mask++){
  const ids=p.hand.map((_,i)=>i).filter(i=>mask&(1<<i));
  if(ids.length>p.focus+1)continue;
  const s=magic(g,p,ids);
  const pressure=s.hit+s.pierce*1.15+s.fall*.56+Math.min(s.heal,enemies[p.id][1]-p.hp);
  const defense=Math.min(s.guard,Math.max(0,p.fall+4-(p.shield||0)))*.94;
  const value=pressure+defense+ids.filter(i=>p.hand[i]===g.pref).length*1.55+random()*(g.stage===0?10:6)-ids.length*1.15;
  if(value>best){best=value;g.plan=ids}
 }
 // Reveal one of the chosen cards, independent of draw order.
 g.enemyTactic=predictOrder(p,g.me,g.plan.length);
 const open=pick(g.plan);
 g.plan=[open,...g.plan.filter(x=>x!==open)];
}
function spend(p,ids,s){
 p.focus=s.triggers.includes(7)?2:Math.min(2,p.focus+2-ids.length);
 if(s.triggers.includes(8))return;
 for(const id of [...ids].sort((a,b)=>b-a))p.used.push(...p.hand.splice(id,1));
 while(p.hand.length<5)p.hand.push(draw(p));
}
function delayedImpact(p,pos,target){
 const area=p.fall?footprints[attackShape(p)][target]:[];
 const grazed=!!p.fall&&!area.includes(pos);
 const meteor=grazed?Math.floor(p.fall/2):p.fall;
 return {area,grazed,meteor}
}
function damage(g,p,own,other,extra,move,aim){
 const pos=move??position(p),target=aim??position(p);
 const {area,grazed,meteor}=delayedImpact(p,pos,target);
 const incoming=other.hit+meteor+extra;
 const total=own.guard+(p.shield||0);
 const blocked=Math.min(total,incoming);
 const shield=Math.min(3,Math.floor((total-blocked)/2));
 const ward=p===g.me&&other.pierce&&active(g,4)?Math.min(3,other.pierce):0;
 if(ward)own.triggers.push(4);
 const pierce=other.pierce-ward;
 const amount=incoming-blocked+pierce+fog(g);
 const hp=Math.min(enemies[p.id][1],p.hp+own.heal-amount);
 return {hp,amount,blocked,pierce,ward,incoming,heal:hp+amount-p.hp,meteor,source:p.source,extra,pos,moved:move!=null,shield,grazed,area,target};
}
function outcome(g){
 const a=magic(g,g.me,g.picks),b=magic(g,g.foe,g.plan);
 return {a,b,...resolvePair(g,g,a,b,g.tactic,g.enemyTactic),turn:g.turn,fog:fog(g)};
}
function offers(g){
 g.options=[0,3,6].map(i=>pick([i,i+1,i+2].filter(n=>!g.relics.includes(n))));
 const unique=privateIds(g.hero).filter(n=>!g.relics.includes(n));
 if(unique.length)g.options.push(pick(unique));
 g.phase='reward';
}
function finish(g){
 if(g.me.hp===g.foe.hp){g.phase='tie';return}
 if(g.me.hp<g.foe.hp){g.phase='lost';return}
 g.wins++;
 g.history.push(g.foe.id);
 if(g.stage===5){g.phase='won';return}
 const elite=g.foe.id===3;
 if(elite)g.reroll++;
 g.nextHp=g.stage===4?30:Math.min(30,Math.max(0,g.me.hp)+6+([1,3].includes(g.stage)&&!elite?8:0));
 if(g.stage===2)g.phase='rest';
 else if(g.stage===4)g.phase='boss';
 else offers(g);
}
function settle(g,r){
 const {a,b,left,right}=r;
 if(a.passive)g.charges--;
 if(a.signature)g.available=false;
 g.special=false;
 g.log.unshift(r);g.counts[g.me.hand[g.picks[0]]]++;
 g.spent.push(...a.triggers);
 applyHit(g.me,left,b,g.picks,a);applyHit(g.foe,right,a,g.plan,b);
 g.tactic={};g.enemyTactic={};
 g.plan=[];g.picks=[];g.swap=false;
 if(g.me.hp<=0||g.foe.hp<=0)finish(g);else g.turn++;
}
function advance(g,id){
 g.stage++;begin(g,id,g.nextHp);
}
function take(g,i){
 if(!g.options.includes(i))return;
 g.relics.push(i);
 if(g.stage===0)g.phase='route';
 else advance(g,g.stage===1?4:6);
}
function redraw(g,i){
 if(i>=personalBase)return;
 const choices=[0,1,2].map(n=>n+3*Math.floor(i/3)).filter(n=>!g.relics.includes(n)&&n!==i);
 if(!choices.length||!g.reroll||!g.options.includes(i))return;
 g.options[g.options.indexOf(i)]=pick(choices);g.reroll--;
}
function selectCard(g,i){
 if(g.phase!=='battle'||!Number.isInteger(i)||i<0||i>4)return;
 if(g.swap){
  const p=g.me;
  p.deck.push(p.hand[i]);p.hand[i]=p.deck.splice(Math.floor(random()*(p.deck.length-1)),1)[0];
  g.picks=[];g.spent.push(6);g.swap=false;return;
 }
 if(!g.plan.length)g.picks=g.picks[0]===i?[]:[i];
 else if(i!==g.picks[0]){
  if(g.picks.includes(i))g.picks=g.picks.filter(x=>x!==i);
  else if(g.picks.length<runeLimit(g))g.picks.push(i);
 }
}

return {kits,spells,runes,sigils,personal,personalBase,privateIds,enemies,zones,recipe,pick,draw,balanced,validDeck,cells,position,neighbors,footprints,attackShape,legalOrder,runeLimit,predictOrder,resolvePair,applyHit,fighter,begin,resetPowers,newGame,fog,eye,active,magic,planTurn,spend,delayedImpact,damage,outcome,offers,finish,settle,advance,take,redraw,selectCard};
}
if(typeof module!=='undefined')module.exports=createRules;
