'use strict';
const paths={
 book:'M12 6Q8 2 2 4V20Q8 18 12 21Q16 18 22 20V4Q16 2 12 6V21M5 8L9 9M15 9L19 8',
 volume:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20',
 mute:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
 gear:'M9 3L10 1H14L15 4L18 5L20 4L23 8L21 10V14L23 16L20 20L18 19L15 20L14 23H10L9 20L6 19L4 20L1 16L3 14V10L1 8L4 4L6 5L9 4ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 log:'M6 3H21V17Q21 21 17 21H5Q2 21 2 17V16H14Q14 21 17 21M6 16V3M9 7H17M9 11H17',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9C9 5 16 5 15 9C15 11 12 11 12 14M12 17V17.4',
 undo:'M4 10L10 4M4 10L10 16M4 10H15A6 6 0 0 1 21 16V19',
 heart:'M12 21L3 12C-3 3 8 1 12 7C16 1 27 3 21 12Z',
 star:'M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z',
 stone:'M12 1L21 12L12 23L3 12ZM12 5V19',
 fire:'M12 2L22 20H2ZM12 9L17 17H7Z',
 skull:'M4 4L12 12L20 4M12 12V22M12 2V7',
 shield:'M12 2L21 6Q21 17 12 22Q3 17 3 6ZM12 6V18',
 close:'M5 5L19 19M19 5L5 19',
 plus:'M12 4V20M4 12H20',
 lock:'M5 10H19V21H5ZM8 10V6A4 4 0 0 1 16 6V10M12 14V17',
 logo:'M12 1Q23 15 1 20Q7 4 23 20Q1 15 12 1ZM12 5Q18 15 4 17Q12 9 20 17Q6 15 12 5ZM12 22L12 20M5 5L7 7M19 5L17 7'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='logo'?.85:1.65)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';
const action=(id,title,ico)=>'<button class="icon" data-click="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(ico)+'</button>';
const btn=(id,title,cl='secondary')=>'<button data-click="'+id+'" class="'+cl+'">'+title+'</button>';
const desc=s=>[['피해',s.hit],['보호막',s.guard],['관통',s.pierce],['회복',s.heal],['다음 턴 낙하',s.fall]].filter(x=>x[1]).map(x=>x.join(' ')).join(' · ');
const runeText=x=>'<b class="r'+x+'">'+runes[x]+'</b>';
const names=k=>[...k].map(runeText).join(' + ');
const frameArt='<svg class="frame" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width=".65"><circle cx="60" cy="60" r="51"/><circle cx="60" cy="60" r="48" stroke-dasharray="1 2"/>'+[0,90,180,270].map((a,i)=>'<g transform="rotate('+a+' 60 60)"><path fill="#101b1d" d="M37 14L52 10L60 1L68 10L83 14L65 12L60 17L55 12Z"/><path d="M60 4L64 10L60 14L56 10Z" fill="'+(i?'#eac37b':'#86edda')+'"/></g>').join('')+'</svg>';
function portrait(id){
 return '<div class="portrait"><div class="face" style="background-position:'+((id%4)*100/3)+'% '+(id>3?100:0)+'%"></div>'+frameArt+'</div>';
}
const edge='<svg class="border" viewBox="0 0 136 208" fill="none" stroke="currentColor"><path d="M6 30V18L18 6H118L130 18V190L118 202H18L6 190V30M10 36V164L19 174M126 36V164L117 174M46 158H62L68 152L74 158H90M64 158L68 162L72 158L68 154Z"/><path d="M101 9L118 10L126 20V35L119 18ZM10 178L19 192L35 198L18 197L10 188ZM126 178L117 192L101 198L118 197L126 188Z" fill="currentColor"/></svg>';
$('dial').innerHTML='<svg viewBox="-200 -200 400 400" fill="none" stroke="currentColor"><circle r="192"/><circle r="184" stroke-dasharray="1 5" stroke-width="6"/><circle r="175"/><circle r="150"/><circle r="145" stroke-dasharray="30 5"/>'+Array.from({length:16},(_,i)=>'<g transform="rotate('+22.5*i+')"><path d="M-15 -151L0 -173L15 -151L0 -159ZM-6 -163L0 -152L6 -163L0 -168ZM0 -195L6 -186L0 -177L-6 -186Z"/></g>').join('')+'</svg>';
const SAVE='runevow.pilgrimage.v2';
let g,view='',saveOk=true,best=0;
try{
 const saved=JSON.parse(localStorage.getItem(SAVE)||localStorage.getItem('stonefall.pilgrimage.v1'));
 if(saved&&saved.game?.me?.hand?.length===5&&zones[saved.game.stage]){
  g=saved.game;muted=saved.muted;quiet=saved.quiet;best=saved.best||0;
  if(g.counts.length===3){
   // Preserve all visible cards and old choices until the next duel.
   g.counts.push(0,0,0);
   for(const p of [g.me,g.foe]){
    for(const i of [0,1,2]){
     const pile=[p.deck,p.used].find(a=>a.includes(i));
     if(pile)pile.splice(pile.indexOf(i),1)
    }
    p.deck.push(3,4,5,3,4,5,3,4,5)
   }
  }
 }
}catch{saveOk=false}
g??=newGame();
let candidate=0;
function choosePilgrim(){
 if(g.phase!=='pilgrim'){
  g.continueAt=g.phase;
  g.phase='pilgrim'
 }
}
if(!kits[g.hero]&&!['won','lost'].includes(g.phase))choosePilgrim();
function startPilgrim(){
 if(g.phase!=='pilgrim')return;
 g.hero=candidate;
 g.phase=g.continueAt||'battle';
 delete g.continueAt;
 resetPowers(g);
 if(['reward','replace'].includes(g.phase)&&g.options.length===3)g.options.push(pick(privateIds(g.hero)))
}
function save(){
 const solo=room?.solo??g;
 best=Math.max(best,solo.wins);
 try{localStorage.setItem(SAVE,JSON.stringify({game:solo,muted,quiet,best}));saveOk=true}catch{saveOk=false}
}
function toast(msg){
 $('toast').textContent=msg;
 $('toast').animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:2000})
}
const fieldGuide='<p><b>예약 피해 · 3×3 전장</b><br>첫 룬을 공개한 뒤 상대 전장의 금색 칸을 눌러 조준하세요. 메테오와 리르의 폭풍은 2×2, 죽음은 세로, 파도는 가로, 나머지는 한 칸입니다. 선택하지 않으면 현재 위치를 노립니다.</p>'+
 '<p>내 전장의 청록 칸으로 한 칸 이동하면 집중 1을 씁니다. ◆를 누르면 제자리에 남습니다. 두 사람의 선택은 시전할 때 함께 공개되며, 범위를 벗어나면 예약 피해가 절반으로 줄어듭니다. 남은 보호막은 절반만 다음 턴에 이어집니다. 두 효과 모두 소수점을 버리고 보호막은 최대 3까지 남습니다.</p>';
const cellName=i=>'ABC'[i%3]+(Math.floor(i/3)+1);
function field(p,self,face){
 const pos=position(p),order=g.tactic||{};
 const selected=(self?order.move:order.aim)??pos;
 const shape=attackShape(p);
 const area=self?[]:footprints[shape][selected];
 const blocked=g.picks.length>g.me.focus;
 const caption=self?(blocked?(g.me.focus?'룬을 빼면 이동 가능':'집중 부족 · 제자리'):
  order.move!=null?'이동 '+cellName(selected)+' · 집중 −1':'이동 · 집중 1'):
  ({row:'가로',column:'세로',square:'2×2',single:'한 칸'})[shape]+' 조준 · '+cellName(selected);
 const squares=cells.map(i=>{
  const allowed=!self||i===pos||!blocked&&neighbors[pos].includes(i);
  const text=i===pos?'◆':i===selected?(self?'◇':'◎'):allowed&&self?'·':'';
  const label=(self?'이동 ':'조준 ')+cellName(i)+(i===pos?' 현재 위치':'')+(area.includes(i)?' 적중 범위':'');
  return '<button type="button" data-click="'+(self?'move':'aim')+':'+i+'" aria-label="'+label+'" aria-pressed="'+(i===selected)+'" class="'+(area.includes(i)?'covered':'')+'" '+(!allowed||room?.waiting?'disabled':'')+'>'+text+'</button>'
 }).join('');
 return '<div class="field '+(self?'travel':'sight')+'">'+portrait(face)+'<div class="cells" role="group" aria-label="'+caption+'">'+squares+'</div>'+
 btn('fieldHelp',caption,'fieldTitle')+'</div>'
}
function setOrder(key,i){
 if(g.phase!=='battle'||!g.plan.length||room?.waiting)return;
 const next={...g.tactic,[key]:i};
 if(key==='move'&&i===position(g.me))delete next.move;
 if(!legalOrder(g.me,g.foe,next,g.picks.length))return;
 g.tactic=next;render();
 document.querySelector('[data-click="'+key+':'+i+'"]')?.focus({preventScroll:true})
}
function revealFields(r){
 for(const [id,result] of [['left',r.left],['right',r.right]]){
  const grid=$(id).querySelector('.cells');
  if(!grid||!result.area)continue;
  const title=$(id).querySelector('.fieldTitle');
  title.textContent=(result.grazed?'빗맞음 · ':'적중 · ')+result.meteor;
  [...grid.children].forEach((b,i)=>{
   b.disabled=true;b.className=result.area.includes(i)?'impact':'';
   b.textContent=i===result.pos?'◆':'';
   b.setAttribute('aria-pressed',String(i===result.pos))
  })
 }
}
function unit(p,side){
 const self=side==='left',max=enemies[p.id][1];
 const tags=[];
 if(g.phase==='battle'){
  if(p.fall)tags.push('<b class="tag danger">'+(p.source==='012'?'☄ 낙하 ':'예약 피해 ')+p.fall+'</b>');
  if(!self&&g.plan.length)tags.push('<b class="tag">공개　'+runeText(p.hand[g.plan[0]])+'</b>');
  if(self&&g.relics.length)tags.push(btn('relics','각인 '+g.relics.length,'tag'));
  if(self&&active(g,6)&&g.turn===1&&!g.plan.length)tags.push(btn('swap',g.swap?'교환 취소':'룬 교환','tag'));
 }
 const face=g.online?room.faces[self===room.host?0:1]:self?(g.hero??candidate):p.id;
 const label=g.online?((self?'나':'친구')+' · '+heroes[face]):self?heroes[face]:enemies[p.id][0];
 const info=self?'relics':g.online?'duelInfo':'enemy';
 const tactical=g.phase==='battle'&&g.plan.length&&p.fall;
 const figure=tactical?field(p,self,face):'<button data-click="'+info+'" aria-label="'+label+' 정보">'+portrait(face)+'</button>';
 $(side).innerHTML=figure+'<h2>'+btn(info,label,'unitName')+'</h2><div class="health" style="--hp:'+Math.max(0,p.hp*100/max)+'%">'+icon('heart')+'<b>'+p.hp+' / '+max+'</b></div><div class="gems">집중 '+[1,2].map(i=>'<i class="pip '+(p.focus>=i?'lit':'')+'"></i>').join('')+'<span>'+p.focus+' / 2</span>'+(p.shield?'<b class="carry">방벽 '+p.shield+'</b>':'')+'</div><div class="tags">'+tags.join('')+'</div>';
}
function render(){
 save();
 document.body.classList.toggle('spinless',quiet);
 $('land').style.filter=['none','hue-rotate(16deg)','saturate(.55)','hue-rotate(62deg)','sepia(.28)','hue-rotate(165deg)'][g.stage];
 $('logo').innerHTML=icon('logo');
 $('route').innerHTML=(g.stage+1)+'장　'+zones[g.stage]+'<div class="track">'+zones.map((_,i)=>'<i class="'+(i===g.stage?'now':i<g.stage?'done':'')+'"></i>').join('')+'</div>';
 $('route').dataset.click='map';
 $('tools').innerHTML=(g.online?btn('quit','나가기','online'):btn('online','친구 대전','online'))+action('book','주문 도감 (B)','book')+action('sound',muted?'효과음 켜기':'효과음 끄기',muted?'mute':'volume')+action('settings','설정','gear');
 $('help').dataset.click=g.online?'duelInfo':'help';
 $('help').innerHTML=icon('help')+'게임 방법';$('log').innerHTML=icon('log')+'전투 기록';
 const p=g.me,locked=g.plan.length>0,ids=g.picks;
 unit(p,'left');unit(g.foe,'right');
 $('turn').textContent=g.turn+' 턴';
 $('slots').innerHTML=[0,1,2].map((_,i)=>{
  const r=p.hand[ids[i]],filled=r!=null;
  const disabled=!filled||(locked&&!i);
  return '<button class="slot '+(filled?'filled':'')+(r>=3?' other':'')+'" style="--pos:'+((r||0)%3*50)+'%" '+(disabled?'disabled':'')+' data-click="card:'+ids[i]+'" aria-label="'+(filled?runes[r]:'빈 슬롯')+'">'+(filled?'':icon(i>=runeLimit(g)?'lock':'plus'))+'</button>'
 }).join('');
 const s=ids.length?magic(g,p,ids):null;
 const title=g.swap?'교환할 룬을 선택하세요':s?s.name:'첫 룬을 선택하세요';
 const sub=g.swap?'한 장을 뽑아 교체합니다':s?desc(s)+(s.reflect?' · 마안 반사':''):'첫 번째 룬은 상대에게 공개됩니다';
 $('summary').innerHTML='<strong>'+title+'</strong><span>'+sub+'</span>';
 const latest=g.log[0];
 const hint=eye(g)?'마안 12　돌을 공개하고 죽음을 더해 반사하세요':fog(g)?'안개 피해 '+fog(g)+'　·　보호막 무시':locked?'룬을 더하거나 바로 시전하세요　·　최대 '+runeLimit(g)+'장':latest?'지난 턴　'+latest.a.name+'　vs　'+latest.b.name+'　·　받은 피해 '+latest.left.amount: g.stage===0?'불 + 돌 + 죽음　✧　메테오':enemies[g.foe.id][3];
 $('notice').innerHTML=btn(eye(g)?'enemy':latest&&!locked?'log':'book',hint,'hint');
 $('pile').innerHTML='<div class="back">'+icon('logo')+'</div>덱　'+p.deck.length;
 if(!$('hand').children.length){
  $('hand').innerHTML=p.hand.map((_,i)=>'<button class="card" data-click="card:'+i+'" style="--tilt:'+((i-2)*4)+'deg;--drop:'+([1,.25,0,.25,1][i])+'rem"><div class="art"></div>'+edge+'<span class="number"></span><b></b></button>').join('')
 }
 ;[...$('hand').children].forEach((el,i)=>{
  const chosen=ids.includes(i);
  el.classList.toggle('chosen',chosen);el.setAttribute('aria-pressed',chosen);
  el.style.setProperty('--pos',p.hand[i]%3*50+'%');
  el.classList.toggle('other',p.hand[i]>=3);
  el.querySelector('b').textContent=runes[p.hand[i]];
  el.querySelector('.number').textContent=chosen?'✓':i+1;
  el.disabled=locked&&(i===ids[0]||!chosen&&ids.length>=runeLimit(g));
  el.title=el.disabled?(chosen?'이미 공개한 룬입니다':'집중이 부족합니다'):runes[p.hand[i]]+' ('+(i+1)+')'
 });
 $('cast').textContent=locked?'주문 시전':'첫 룬 공개';
 $('cast').disabled=!s||g.swap;
 $('undo').innerHTML=icon('undo')+'되돌리기';
 $('undo').disabled=ids.length<=Number(locked);
 if(g.online)duelHud();
 else if(g.phase!=='battle'&&$('home').hidden)show(g.phase);
 else if(kits[g.hero]){
  const k=kits[g.hero],status=!g.available?'사용 완료':!locked?'공개 후 사용':g.special?'적용 중 · 취소':'추가';
  const warning=eye(g)?(s?.reflect?'마안 반사':'마안 12 · 돌 → 죽음'):fog(g)?'안개 '+fog(g):'';
  $('notice').innerHTML='<div class="skills">'+(warning?btn('enemy',warning,'danger'):'')+
   btn('relics',k.passive+' '+g.charges+'/'+k.limit+(s?.passive?' 발동':''),s?.passive?'procced':'')+
   '<button class="invoke" data-click="invoke" aria-pressed="'+g.special+'" '+(!locked||!g.available?'disabled':'')+' title="'+desc(k.power)+'">'+k.spell+' · '+status+'</button></div>';
 }
}
const modal=$('modal');
const row=(a,b)=>'<div class="row"><b>'+a+'</b><span>'+b+'</span></div>';
const group=items=>'<div class="options">'+items.join('')+'</div>';
const stack=content=>'<div class="stack">'+content+'</div>';
const ally=id=>enemies[id][0];
const relicCard=(i,cmd,label='선택')=>{
 const personal=i>=personalBase;
 const redraw=!personal&&(g.reroll||g.canRoll)&&cmd.startsWith('take')&&g.relics.filter(n=>Math.floor(n/3)===Math.floor(i/3)).length<2;
 const alt=personal&&['reward','replace'].includes(g.phase)&&privateIds(g.hero).every(n=>!g.relics.includes(n));
 return '<div class="option '+(personal?'exclusive':'')+'"><button data-click="'+cmd+'">'+icon(sigils[i][2])+'<strong>'+sigils[i][0]+'</strong><span>'+(personal?'<b>캐릭터 전용</b><br>':'')+sigils[i][1]+'</span><b>'+label+'</b></button>'+
  (redraw?btn('roll:'+i,'후보 교체','link'):alt?btn('alt:'+i,'다른 전용 각인','link'):'')+'</div>'
};
function pilgrimPanel(){
 const k=kits[candidate];
 return '<div class="lounge pilgrim"><div class="lobbyHead"><h1>순례자 선택</h1>'+btn('online','친구 대전','online')+'</div>'+
  '<div id="heroes">'+heroes.map((name,i)=>'<button data-click="pickhero:'+i+'" aria-pressed="'+(i===candidate)+'">'+portrait(i)+'<span>'+name+'</span></button>').join('')+'</div>'+
  '<div class="duo" aria-live="polite"><article class="player"><div class="seat">'+portrait(candidate)+'<b>나의 순례자</b><strong>'+k.name+' · '+k.role+'</strong><span>체력 '+(editing?30:g.me.hp)+' / 30</span></div>'+kitText(candidate)+'</article>'+
  '<article class="player preview"><h2>전용 각인</h2><div>첫 승리 후 보상에서 선택</div>'+privateIds(candidate).map(i=>'<section><b>'+icon(sigils[i][2])+sigils[i][0]+'</b>'+sigils[i][1]+'</section>').join('')+'</article></div>'+
  deckBar(candidate)+
  stack(btn('home','메인 화면')+btn('depart','순례 시작','primary'))+'</div>'
}
function show(name){
 view=name;
 if(name==='tradeStep'){
  modal.innerHTML=tradePanel();if(!modal.open)modal.showModal();return
 }
 if(name==='pilgrim'){
  modal.innerHTML=pilgrimPanel();
  if(!modal.open)modal.showModal();
  return
 }
 let title='',intro='',body='';
 const ended=g.phase!=='battle';
 const hp='체력 '+g.me.hp+' → '+g.nextHp+' / 30';
 const again=stack(btn('home','메인 화면')+btn('exportDeck','순례 덱 복사')+btn('new','새 순례 시작','primary')+btn('log','전투 기록')+btn('online','친구 대전'));
 switch(name){
 case 'fieldHelp':title='조준과 이동';body=fieldGuide;break;
 case 'duelInfo':
 title='친구 대전';intro='먼저 2승을 거두면 승리합니다. 무승부는 각인 없이 다시 겨룹니다.';
 body='<div class="duo"><article class="player"><h2>나 · '+heroes[g.hero]+'</h2>'+kitText(g.hero,g.charges,g.available)+'</article><article class="player"><h2>친구 · '+heroes[g.rival]+'</h2>'+kitText(g.rival,g.rivalCharges,g.rivalAvailable)+'</article></div>'+
 row('내 각인',g.relics.map(i=>sigils[i][0]).join(' · ')||'없음')+row('친구 각인',g.opposing.map(i=>sigils[i][0]).join(' · ')||'없음')+'<p>첫 룬 8초 · 조합 16초 · 각인 24초. 첫 룬 공개 후 전용 마법을 누르면 집중 소모 없이 기본 주문에 더해집니다. 시간 초과 시 공개한 한 장만 시전합니다. 도감을 열어도 시간은 흐릅니다.</p>'+fieldGuide;break;
 case 'help':
 title='순례자의 길잡이';intro='여섯 결투에서 살아남아 잃어버린 이름을 되찾으세요.';
 body='<p>① 손에서 룬 한 장을 고르고 <b>첫 룬 공개</b>를 누르세요. 상대도 첫 룬을 동시에 공개합니다. 이제 첫 장은 고정됩니다.</p><p>② 최대 두 장을 더하거나 바로 <b>주문 시전</b>을 누르세요. 첫 장은 무료이고 추가 룬마다 집중 1을 씁니다. 매 턴 1 회복하며 최대 2입니다. 순서와 관계없이 조합이 완성됩니다.</p><p>③ 이번 턴의 보호막은 일반 피해와 예약된 운석을 막습니다. 관통과 7턴부터 양쪽에 2씩 증가하는 안개 피해는 막지 못합니다. 동시에 쓰러지면 음수까지 비교해 체력이 높은 쪽이 이깁니다.</p><p>④ 사용한 만큼 다시 뽑고, 덱이 비면 버린 룬을 섞습니다. 전투 후 체력은 이어지고 각인은 이번 순례 동안 유지됩니다. 패배하면 새로 시작합니다.</p>'+row('1 ~ 5','룬 선택 / 해제')+row('Enter · Esc','공개 및 시전 · 되돌리기')+row('B · L','주문 도감 · 전투 기록')+fieldGuide+stack(btn('book','주문 도감'));
 break;
 case 'map':
 title='순례의 여정';intro='최고 기록　'+best+' / 6 승';
 body=zones.map((z,i)=>row((i+1)+'장　'+z,(g.history[i]!=null?'승리 · '+ally(g.history[i]):i===g.stage?'현재 전투':'미답지'))).join('')+stack(btn('relics','보유 각인'));
 break;
 case 'book':
 title='주문 도감';intro=$('home').hidden?'총 83종　·　현재 시전 가능한 조합에 ✦ 표시':'총 83종 · 룬을 조합해 주문을 완성하세요';
 body=Object.keys(spells).sort((a,b)=>a.length-b.length||a.localeCompare(b)).map(k=>{
  const [name,hit,guard,pierce,heal,fall]=spells[k];
  const hand=[...g.me.hand];
  const ok=$('home').hidden&&k.length<=runeLimit(g)&&(!g.plan.length||k.includes(g.me.hand[g.picks[0]]))&&[...k].every(x=>{const i=hand.indexOf(+x);if(i<0)return false;hand.splice(i,1);return true});
  return {ok,html:row((ok?'✦ ':'')+name,'<span>'+names(k)+'</span>　'+desc({hit,guard,pierce,heal,fall}))}
 }).sort((a,b)=>b.ok-a.ok).map(a=>a.html).join('');break;
 case 'enemy':
 title=ally(g.foe.id);intro=enemies[g.foe.id][3];body=row('체력',g.foe.hp+' / '+enemies[g.foe.id][1])+row('선호 룬',runeText(g.pref))+row('남은 덱',g.foe.deck.length+'장');break;
 case 'relics':
 title='보유 각인';intro='결투마다 한 번 발동하고, 다음 결투에서 다시 충전됩니다.';
 body='<article class="player"><h2>'+heroes[g.hero]+'</h2>'+kitText(g.hero,g.charges,g.available)+'</article>'+
 (g.relics.map(i=>row(sigils[i][0]+(active(g,i)&&!(i===6&&(g.turn>1||g.plan.length))?' · 준비':' · 종료'),sigils[i][1])).join('')||'<p class="desc">첫 승리 후 각인을 얻습니다.</p>');break;
 case 'deck':
 title='나의 룬 덱';intro='각 룬 3장씩 총 18장. 덱이 비면 버린 룬을 섞습니다.';
 body='<div id="gallery">'+runes.map((name,i)=>'<div><div class="card '+(i>=3?'other':'')+'" style="--pos:'+i%3*50+'%"><div class="art"></div>'+edge+'<b>'+name+'</b></div><span>'+['즉시 피해','보호막','관통','회복','지연 피해','복합 공격'][i]+'</span></div>').join('')+'</div>'+
 ['hand','deck','used'].map((part,i)=>row(['손패','뽑을 덱','버린 룬'][i],runes.map((r,j)=>r+' '+g.me[part].filter(x=>x===j).length).join('　'))).join('')+
 '<p>슬라네의 샘에서 생명을, 리르의 바다에서 파도를, 루의 창에서 빛을 새겼습니다. 파도 주문의 예약 피해는 다음 턴에 보호막으로 막을 수 있습니다.</p>'+stack(btn('book','주문 도감'));break;
 case 'log':{
 title='전투 기록';intro=ally(g.foe.id)+' · '+g.log.length+'턴 진행';
 const report=d=>(d.area?.length?'조준 '+cellName(d.target)+' · 위치 '+cellName(d.pos)+(d.grazed?' · 빗맞음':' · 적중')+' / ':'')+(d.shield?'이월 '+d.shield+' · ':'')+'일반 '+d.incoming+' − 흡수 '+d.blocked+' + 관통 '+d.pierce+(d.ward?' (묘지기 −'+d.ward+')':'')+' · 회복 '+d.heal+' → 체력 '+d.hp;
 const played=s=>[s.name,s.passive,s.signature,...s.triggers.map(i=>sigils[i][0])].filter(Boolean).join(' + ');
 body=g.log.map(r=>'<p><b>'+r.turn+'턴　'+played(r.a)+' vs '+played(r.b)+'</b>　안개 '+r.fog+'</p>'+row('나',report(r.left))+row('상대',report(r.right))).join('')||'<p class="desc">시전한 주문과 피해가 여기에 기록됩니다.</p>';break}
 case 'settings':
 title='설정';intro=saveOk?'현재 브라우저에 자동 저장 중':'저장 공간에 접근할 수 없습니다. 창을 닫으면 진행이 사라집니다.';
 body=row('효과음',btn('sound',muted?'꺼짐':'켜짐'))+row('간소화 연출',btn('motion',quiet?'켜짐':'꺼짐'))+stack(btn(g.online?'duelInfo':'help','게임 방법')+(g.online?btn('quit','대전 나가기'):btn('home','메인 화면')+btn('reset','순례 포기')));break;
 case 'reset':
 title='이번 순례를 포기할까요?';intro='모든 각인과 진행 상황이 초기화됩니다. 최고 기록은 유지됩니다.';
 body=stack(btn('close','계속하기')+btn('new','포기하고 재시작'));break;
 case 'reward':
 title='승리 · 각인 선택';intro=hp+'　|　다음 전투부터 적용됩니다.'+(g.reroll?'　교체 '+g.reroll+'회':'');
 body=group(g.options.map(i=>relicCard(i,'take:'+i)))+stack(btn('log','전투 기록','link'));break;
 case 'route':
 title=zones[g.stage+1];intro='체력 '+g.nextHp+' / 30　·　다음 결투를 선택하세요.';
 body=group([g.stage===0?2:5,3].map((id,i)=>btn('path:'+id,portrait(id)+'<strong>'+ally(id)+'</strong><span>체력 '+enemies[id][1]+' · '+runes[enemies[id][2]]+' 선호</span><b>'+(i?'정예 · 승리 시 후보 교체 +1':'일반 · 승리 시 추가 회복 +8')+'</b>','option')));break;
 case 'rest':
 title='승리 · 돌무덤의 쉼터';intro=hp+'　·　체력을 회복하거나 보유 각인을 교체하세요.';
 body=stack(btn('heal','회복 +'+(Math.min(30,g.nextHp+12)-g.nextHp)+' 후 출발','primary'))+group(g.relics.map(i=>relicCard(i,'replace:'+i,'이 각인 교체')));break;
 case 'replace':
 title='새길 각인 선택';intro=sigils[g.old][0]+' 대신 새 각인을 선택하세요.';
 body=group(g.options.map(i=>relicCard(i,'exchange:'+i)))+stack(btn('back','돌아가기'));break;
 case 'boss':
 title='승리 · 마지막 비석';intro='체력을 모두 회복했습니다. 비석에는 당신이 되찾으려던 이름이 새겨져 있습니다.';
 body=group([btn('bossfight',portrait(7)+'<strong>발로르의 눈</strong><span>'+enemies[7][3]+'</span><b>마지막 결투 시작</b>','option')]);break;
 case 'won':
 title='룬의 서약을 이루다';intro='여섯 개의 비석이 물속으로 가라앉았다. 파도 소리 사이로, 그리웠던 목소리가 내 이름을 불렀다.';
 body=row('순례 완료','6 / 6 승')+row('각인',g.relics.map(i=>sigils[i][0]).join(' · '))+again;break;
 case 'lost':
 title='순례의 끝';intro=ally(g.foe.id)+'에게 패배했습니다. 새 순례에서는 각인이 초기화됩니다.';
 body=row('승리',g.wins+' / 6')+row('최종 체력','나 '+g.me.hp+'　상대 '+g.foe.hp)+again;break;
 case 'tie':
 title='무승부';intro='두 이름이 동시에 지워졌습니다. 전투 시작 시점의 체력과 각인으로 다시 도전하세요.';body=stack(btn('retry','다시 결투','primary'));break;
 }
 modal.innerHTML=(!ended||name!==g.phase?action('close','닫기','close').replace('class="icon"','class="icon close"'):'')+'<h1>'+title+'</h1><p class="desc">'+intro+'</p>'+body;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function hide(){
 if(!$('home').hidden&&!room){editing=false;view='';modal.close();return}
 if(view==='pending'||view==='lobby'){leaveRoom();return}
 if(g.online&&['done','reward'].includes(g.step)){duelDialog();return}
 if(g.phase!=='battle'){show(g.phase);return}
 view='';modal.close();
}
modal.addEventListener('cancel',e=>{e.preventDefault();hide()});
function command(cmd){
 if(anim)return;
 const [key,value]=cmd.split(':'),i=Number(value);
 if(forge.open){forgeAction(key,value);return}
 if(handleMenu(key))return;
 if(key==='card'&&g.me.hand[i]!=null)sound(['ember','rock','soul','leaf','tide','sun'][g.me.hand[i]]);
 if(key==='take'||key==='exchange')sound('seal');
 if(key==='host'||key==='go'||key==='online')sound('lock');
 if(onlineAction(key,i))return;
 if(key==='close'){hide();return}
 if(key==='sound'||key==='motion'){
  if(key==='sound')muted=!muted;else quiet=!quiet;
  sound('tap');render();if(modal.open)show('settings');return
 }
 sound('tap');
 switch(key){
 case 'new':homeScreen();prepare();return;
 case 'pickhero':
  if(!kits[i]||!editing&&g.phase!=='pilgrim')return;
  candidate=i;show('pilgrim');modal.querySelector('[aria-pressed="true"]').focus({preventScroll:true});return;
 case 'depart':
  if(editing&&kits[g.hero]&&!['lost','won','pilgrim'].includes(g.phase)&&!confirm('저장된 순례를 포기하고 새로 출발할까요?'))return;
  persistLibrary({...library,hero:candidate});
  if(editing||!g.stage&&g.turn===1&&!g.plan.length)g=newGame(candidate,[...chosen(candidate).counts]);
  else startPilgrim();
  editing=false;hideHome();break;
 case 'invoke':
  if(!g.plan.length||!g.available||g.phase!=='battle')return;
  g.special=!g.special;sound('seal');break;
 case 'alt':{
  const next=privateIds(g.hero).find(n=>n!==i&&!g.relics.includes(n));
  if(next!=null&&g.options.includes(i))g.options[g.options.indexOf(i)]=next;
  break
 }
 case 'aim':case 'move':setOrder(key,i);return;
 case 'card':selectCard(g,i);if(g.picks.includes(i)&&!quiet)runePulse(i,g.me.hand[i]);break;
 case 'undo':if(g.picks.length>Number(!!g.plan.length))g.picks.pop();else g.swap=false;break;
 case 'swap':g.swap=!g.swap;g.picks=[];break;
 case 'go':{
  if(g.phase!=='battle'||!g.picks.length||g.swap)return;
  if(!g.plan.length){planTurn(g);sound('lock');break}
  const r=outcome(g);
  $('summary').innerHTML='<strong>'+r.a.name+'</strong><span>상대 · '+r.b.name+'</span>';
   $('cast').disabled=true;
   $('notice').innerHTML=r.a.reflect?'<strong class="tag">마안 반사 · 상대에게 피해 12</strong>':'';
  animateCast(r,()=>{settle(g,r);if(['rest','boss'].includes(g.phase)){g.afterTrade=g.phase;g.phase='tradeStep'}render();if(g.phase!=='battle')sound('win')});return
 }
 case 'take':
  take(g,i);
  if(g.stage===0&&g.phase==='route'){g.afterTrade=g.phase;g.phase='tradeStep'}
  break;
 case 'trade':
 case 'skipTrade':
  if(g.phase!=='tradeStep')return;
  if(key==='trade'){
   const a=+$('trade0').value,b=+$('trade1').value;
   const next=[...(g.build||balanced)];next[a]--;next[b]++;
   if(!validDeck(next)||a===b){modal.querySelector('.desc').textContent='서로 다른 두 룬을 선택하세요.';return}
   g.build=next;
  }
  g.phase=g.afterTrade;delete g.afterTrade;break;
 case 'roll':redraw(g,i);break;
 case 'path':advance(g,i);break;
 case 'heal':g.nextHp=Math.min(30,g.nextHp+12);g.phase='route';break;
 case 'replace':g.old=i;offers(g);g.phase='replace';break;
 case 'exchange':g.relics[g.relics.indexOf(g.old)]=i;g.phase='route';break;
 case 'back':g.phase='rest';break;
 case 'bossfight':advance(g,7);break;
 case 'retry':{const pref=g.pref;begin(g,g.foe.id,g.entry);g.pref=pref;break}
 default:show(key);return;
 }
 if(modal.open&&g.phase==='battle'){modal.close();view=''}
 render()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-click]');
 if(b&&!b.disabled)command(b.dataset.click);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.closest('.field'))return;
 if(!$('home').hidden||forge.open||modal.open||anim||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 const cmd=({'Enter':'go','Escape':'undo','b':'book','l':'log'})[e.key]||(/^[1-5]$/.test(e.key)?'card:'+(+e.key-1):null);
 if(cmd){e.preventDefault();command(cmd)}
});
if(sessionStorage.playing==='yes'&&kits[g.hero]&&!location.hash.startsWith('#join='))render();else homeScreen();
if(!saveOk)toast('자동 저장을 사용할 수 없습니다.');
addEventListener('hashchange',openInvitation);
if(location.hash.startsWith('#join='))openInvitation();else if(sessionStorage.duelRoom)connectRoom(...JSON.parse(sessionStorage.duelRoom));
