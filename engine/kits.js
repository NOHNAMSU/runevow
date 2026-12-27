'use strict';
function createKits(){
// Both the worker and the client use these definitions for previews and resolution.
const kits=[
 {name:'은빛 기사',role:'수호',passive:'은빛 맹세',when:'빛을 포함하면',limit:2,bonus:{guard:2},test:s=>s.key.includes('5'),
  spell:'여명의 성검',power:{guard:1,pierce:3,hit:1}},
 {name:'불꽃 술사',role:'화력',passive:'잔불',when:'불을 포함하면',limit:2,bonus:{hit:2},test:s=>s.key.includes('0'),
  spell:'홍련 폭발',power:{hit:1,pierce:3}},
 {name:'숲의 궁수',role:'정밀',passive:'두 번째 화살',when:'룬 두 장을 쓰면',limit:2,bonus:{pierce:1},test:s=>s.key.length===2,
  spell:'바람 가르기',power:{pierce:4,guard:1}},
 {name:'적철 기사',role:'역습',passive:'불굴',when:'체력 16 이하에서 시전하면',limit:2,bonus:{hit:2},test:(s,p)=>p.hp<=16,
  spell:'강철 반격',power:{hit:3,guard:2}},
 {name:'바위 거인',role:'방벽',passive:'대지의 숨',when:'돌을 포함하면',limit:2,bonus:{heal:2},test:s=>s.key.includes('1'),
  spell:'산맥의 포옹',power:{guard:3,heal:2,hit:1}},
 {name:'까마귀 마녀',role:'흡수',passive:'검은 깃털',when:'죽음을 포함하면',limit:2,bonus:{heal:1},test:s=>s.key.includes('2'),
  spell:'영혼 수확제',power:{pierce:1,hit:1,heal:3}},
 {name:'망령왕',role:'저주',passive:'망자의 행렬',when:'룬 세 장을 쓰면',limit:2,bonus:{pierce:1},test:s=>s.key.length===3,
  spell:'왕의 장송곡',power:{pierce:2,fall:5}},
 {name:'외눈의 신',role:'예언',passive:'예지',when:'예약 피해를 주는 주문을 쓰면',limit:2,bonus:{hit:2},test:s=>s.fall>0,
  spell:'파멸의 시선',power:{fall:5}}
];
function empower(g,p,s){
 const kit=kits[g.hero];
 if(!kit)return s;
 function add(values){
  for(const attr of Object.keys(values))s[attr]+=values[attr]
 }
 // Check the base combination before layering the signature spell.
 if(g.charges>0&&kit.test(s,p)){
  add(kit.bonus);s.passive=kit.passive
 }
 if(g.special&&g.available&&(g.online?g.step==='cast':g.plan.length>0)){
  add(kit.power);s.signature=kit.spell
 }
 return s
}

return {kits,empower};
}
if(typeof module!=='undefined')module.exports=createKits;
