'use strict';
// Local field notes never enter the combat engine or a room packet.
const studyDialog=$('research');
const journalKey='runevow.research.v1';
const lessons={
 '0':['한 점의 열을 적에게 던진다.','일반 피해를 입히기'],
 '1':['가장 단단한 룬 하나로 몸을 가린다.','피해를 한 번 막기'],
 '2':['생의 끝은 방패 너머에 닿는다.','관통 피해를 입히기'],
 '3':['시든 잎에 숨을 불어넣는다.','잃은 체력을 회복하기'],
 '4':['밀려온 물결이 적을 치고 방벽으로 남는다.','공격하며 피해를 막기'],
 '5':['눈부신 창이 방패를 뚫는다.','일반·관통 피해를 함께 주기'],
 '00':['같은 불씨 둘을 뾰족하게 벼린다.','일반 피해를 입히기'],
 '01':['달군 바위로 몸을 감싼다.','공격하며 피해를 막기'],
 '02':['불꽃에 떠도는 넋을 깃들인다.','일반·관통 피해를 함께 주기'],
 '11':['두 겹의 바위로 성을 쌓는다.','한 번에 피해 3 이상 막기'],
 '012':['불타는 돌에 죽음을 새기면 하늘이 열린다.','다음 턴에 운석을 직격시키기'],
 '444':['세 물결을 포개 폭풍을 부른다.','다음 턴에 폭풍을 직격시키기']
};
const grades=['미발견','발견','검증','숙련'];
const effectNames=['일반 피해','보호막','관통','회복','예약 피해'];
let notes={},notesError=false,study,labFrame;
function loadNotes(){
 try{
  const saved=JSON.parse(localStorage.getItem(journalKey)||'{}');
  for(const k of spellIds){
   const foes=saved?.[k];
   if(Array.isArray(foes))notes[k]=[...new Set([...(notes[k]||[]),...foes.filter(id=>typeof id==='string'&&/^(solo|hero)[0-7]$/.test(id))])]
  }
 }catch{notesError=true}
}
loadNotes();
function discover(k,enemy){
 if(!spells[k]||notes[k]&&(!enemy||notes[k].includes(enemy)))return;
 loadNotes();
 notes[k]??=[];
 if(enemy&&!notes[k].includes(enemy))notes[k].push(enemy);
 try{localStorage.setItem(journalKey,JSON.stringify(notes));notesError=false}
 catch{notesError=true}
}
function grade(k){
 return !notes[k]?0:notes[k].length>=3?3:notes[k].length?2:1
}
function challenge(k){
 const [,hit,guard,pierce,heal,fall]=spells[k];
 return lessons[k]?.[1]||(fall?'다음 턴에 예약 피해 직격':pierce?'관통 피해 입히기':heal?'체력 회복하기':guard?'피해 막기':'일반 피해 입히기')
}
function recordCombat({a,left,right},enemy){
 const k=a.key;
 const [,hit,guard,pierce,heal,fall]=spells[k];
 const normal=a.hit>right.blocked;
 let ok=pierce?right.pierce>0:heal?left.heal>0:guard?left.blocked>0:hit&&normal;
 if(k==='4'||k==='01')ok=normal&&left.blocked>0;
 if(k==='5'||k==='02')ok=normal&&right.pierce>0;
 if(k==='11')ok=left.blocked>=3;
 discover(k,!fall&&ok?enemy:null);
 // Credit the caster of the previous spell, not this turn's follow-up.
 if(right.meteor&&!right.grazed&&spells[right.source]?.[5])discover(right.source,enemy)
}
const currentKey=()=>study.runes.slice().sort().join('');
function canCast(k){
 if(!g.me||g.swap||room?.waiting||k.length>runeLimit(g))return false;
 if(g.plan.length&&!k.includes(g.me.hand[g.picks[0]]))return false;
 const hand=g.me.hand.slice();
 return [...k].every(x=>{
  const i=hand.indexOf(+x);
  if(i<0)return false;
  hand.splice(i,1);return true
 })
}
function art(i,label){
 return '<span class="runeArt '+(i>=3?'sea':'')+'" style="--pos:'+i%3*50+'%">'+(label?runeText(i):'')+'</span>'
}
function sealIcon(k,known){
 const shape=known?scores[k].split(/[ /]/)[1]:'gem';
 return '<svg class="sign" viewBox="-14 -14 28 28" aria-hidden="true"><path d="'+glyphs[shape]+'" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
}
function studyBtn(action,title,disabled=false,cls=''){
 return '<button class="'+cls+'" data-click="'+action+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
}
function openStudy(tab){
 const combat=!forge.open&&$('home').hidden;
 const seed=forge.open?draft.target:null;
 study={combat,tab,runes:seed?[...seed].map(Number):[],reveal:combat||!!seed,filter:'',query:'',selected:seed,focus:2};
 loadNotes();drawStudy();
 if(!studyDialog.open)studyDialog.showModal()
}
function closeStudy(){
 cancelAnimationFrame(labFrame);
 if(studyDialog.open)studyDialog.close();
 study=null
}
studyDialog.oncancel=e=>{e.preventDefault();closeStudy()};
function drawStudy(){
 cancelAnimationFrame(labFrame);
 const {tab,combat}=study;
 const focus=document.activeElement?.dataset.click;
 const count=Object.keys(notes).length;
 studyDialog.innerHTML='<div class="studyHead"><div class="studyTabs">'+
 (combat?'':studyBtn('lab','마법 연구실',false,tab==='lab'?'litTab':''))+
 studyBtn('book','마법서',false,tab==='book'?'litTab':'')+'</div>'+
 '<span class="progressText">발견 '+count+' / 83</span>'+action('closeStudy','닫기','close')+'</div>'+
 '<div class="studyTrack"><i style="width:'+count/83*100+'%"></i></div>'+
 (notesError?'<div role="alert" class="error">연구 기록을 저장할 수 없습니다. 브라우저 저장 공간을 확인하세요.</div>':'')+
 '<div class="studyBody '+tab+'"><div id="labMain"></div><div id="labNote" aria-live="polite"></div></div>';
 if(tab==='book')drawBook();else drawBench();
 if(focus)studyDialog.querySelector('[data-click="'+focus+'"]')?.focus({preventScroll:true})
}
function drawBench(){
 const k=currentKey(), {hand,focus,runes:chosenRunes}=study;
 const pool=hand||[0,1,2,3,4,5];
 const remaining=hand?.slice();
 for(const id of chosenRunes)remaining?.splice(remaining.indexOf(id),1);
 const full=k.length===(hand?focus+1:3);
 const slots=[0,1,2].map(i=>chosenRunes[i]!=null?
  '<button aria-label="'+runes[chosenRunes[i]]+' 제거" data-click="drop:'+i+'">'+art(chosenRunes[i],true)+'</button>':
  '<span class="emptyRune">'+icon(hand&&i>focus?'lock':'plus')+'</span>').join('');
 const options=pool.map(id=>{
  const index=remaining?.indexOf(id);
  if(index>=0)remaining.splice(index,1);
  return studyBtn('mix:'+id,art(id,true),full||index===-1)
 }).join('');
 $('labMain').innerHTML='<div class="labMode">'+studyBtn('free','자유 실험',false,!hand?'litTab':'')+studyBtn('practice','손패 연습',false,hand?'litTab':'')+
 (hand?'<label>집중 <select id="labFocus">'+[0,1,2].map(n=>'<option '+(n===focus?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+studyBtn('practice','다시 뽑기'):'')+'</div>'+
 '<div class="crucible"><div class="wheel">'+$('dial').innerHTML+'</div><div class="sockets">'+slots+'</div><canvas width="800" height="320" id="labFx"></canvas></div>'+
 (study.goal?'<div class="labHint">과제 · '+clue(study.goal)+'</div>':'')+'<div id="castStatus" role="status">'+(k&&notes[k]?spells[k][0]+' · '+spellDesc(k):k?families(k):'룬을 1~3장 조합하세요')+'</div>'+
 '<div class="labCommands">'+studyBtn('clearMix','비우기',!k)+studyBtn('experiment',icon('star')+'실험 시전',!k,'gilded')+'</div>'+
 '<div class="ingredients">'+options+'</div><div class="labHint">'+(hand?safeText((draft||chosen(forgeHero())).name)+' · 실제 전투와 별개인 연습 손패입니다.':'같은 룬도 여러 번 선택할 수 있습니다. 놓은 룬을 누르면 빠집니다.')+'</div>';
 if(hand)$('labFocus').onchange=e=>{
  study.focus=Number(e.target.value);study.runes=chosenRunes.slice(0,study.focus+1);drawStudy()
 };
 drawNote(k);
 if(study.aim!=null)drawTarget(k)
}
function drawTarget(k){
 const target=study.aim,pos=3;
 const {meteor,grazed,area}=delayedImpact({source:k,fall:spells[k][5]},pos,target);
 const tiles=cells.map(i=>'<button data-click="trial:'+i+'" class="'+(area.includes(i)?'targetArea':'')+'" aria-label="'+cellName(i)+(i===pos?' 표적':'')+'" aria-pressed="'+(i===target)+'">'+(i===pos?'◆':cellName(i))+'</button>').join('');
 document.querySelector('#research .crucible').innerHTML='<div class="targetDemo"><div>'+tiles+'</div><div>표적 ◆ · A2<br>조준 '+cellName(target)+'<br><b>'+(grazed?'빗맞음':'직격')+' '+meteor+'</b>'+studyBtn('endTrial','조준 종료')+'</div></div>';
 $('castStatus').textContent='칸을 눌러 방벽이 없는 표적을 조준하세요.'
}
function drawBook(){
 const {combat,query,filter,reveal}=study;
 $('labMain').innerHTML='<div class="catalogTools"><input type="search" aria-label="주문 또는 룬 검색" placeholder="주문 또는 룬 검색" id="findSpell">'+
 '<select id="category" aria-label="주문 필터">'+[['','모든 주문'],['known','발견한 주문'],['unknown','미발견'],['master','숙련'],['lessons','연구 과제'],['1','룬 1장'],['2','룬 2장'],['3','룬 3장']].map(([v,s])=>'<option value="'+v+'">'+s+'</option>').join('')+'</select></div>'+
 '<div class="catalogMode">'+(combat?'<span>✦ 시전 가능'+(g.online?' · 대전 시간 진행 중':'')+'</span>':'<label><input id="revealAll" type="checkbox" '+(reveal?'checked':'')+'> 전체 공개</label>')+'<span id="matchCount"></span></div><div id="catalog"></div>';
 $('category').value=filter;$('findSpell').value=query;
 $('findSpell').oninput=e=>{study.query=e.target.value;filterBook()};
 $('category').onchange=e=>{study.filter=e.target.value;filterBook()};
 if(!combat)$('revealAll').onchange=e=>{study.reveal=e.target.checked;filterBook()};
 filterBook()
}
function filterBook(){
 const {combat,filter,reveal,query}=study;
 const q=query.replace(/[\s+]/g,'');
 const ids=spellIds.filter(k=>{
  if(filter==='known'&&!notes[k]||filter==='unknown'&&notes[k]||filter==='master'&&grade(k)<3||filter==='lessons'&&!lessons[k]||+filter&&k.length!==+filter)return false;
  const text=notes[k]||reveal?spells[k][0]+[...k].map(i=>runes[i]).join(''):clue(k);
  return !q||text.replaceAll(' ','').includes(q)
 });
 const available=new Set(combat?ids.filter(canCast):[]);
 if(combat)ids.sort((a,b)=>Number(available.has(b))-Number(available.has(a)));
 study.selected=ids.includes(study.selected)?study.selected:ids[0];
 $('matchCount').textContent=ids.length+'개';
 $('catalog').innerHTML=ids.map(k=>{
  const known=notes[k]||reveal;
  return '<button data-click="inspect:'+k+'" aria-pressed="'+(k===study.selected)+'" class="entry rank'+grade(k)+'">'+sealIcon(k,known)+
  '<span><b>'+(available.has(k)?'✦ ':'')+(known?spells[k][0]:'미지의 주문')+'</b><span>'+(known?names(k):k.length+'장 · '+families(k))+'</span></span><span>'+grades[grade(k)]+'</span></button>'
 }).join('')||'<p>일치하는 주문이 없습니다. 검색어나 필터를 바꿔 보세요.</p>';
 drawNote(study.selected);
 const active=$('catalog').querySelector('[aria-pressed=true]');
 if(active)$('catalog').scrollTop=active.offsetTop-$('catalog').offsetTop-48
}
function families(k){
 return effectNames.filter((_,i)=>spells[k][i+1]).join(' · ')
}
function clue(k){
 return lessons[k]?.[0]||runes[k[0]]+' 룬을 포함한 '+k.length+'장으로 '+families(k)+' 효과를 만들어 보세요.'
}
function drawNote(k){
 const book=study.tab==='book';
 const known=k&&(notes[k]||book&&study.reveal);
 const deck=draft||chosen(forgeHero());
 let content='';
 if(!k){
  const next=Object.keys(lessons).find(id=>!notes[id]);
  content=book?'검색 결과에서 주문을 선택하세요.':next?'<b>다음 단서</b><p>'+clue(next)+'</p>':'새로운 룬 조합을 시도해 보세요.'
 }else if(!known){
  content='<b>'+families(k)+'</b><p>'+clue(k)+'</p>'+(book?studyBtn('tryClue','단서로 실험하기'):'실험 시전으로 마법서에 기록하세요.')
 }else{
  const shape={square:'2×2',row:'가로 3칸',column:'세로 3칸',single:'한 칸'}[attackShape({source:k})];
  const effects=effectNames.map((title,i)=>spells[k][i+1]?'<div><span>'+title+'</span><b>'+spells[k][i+1]+'</b></div>':'').join('');
  content='<div class="formula">'+names(k)+'</div><div class="metrics">'+effects+'</div>';
  if(spells[k][5])content+='<div class="labHint">다음 턴 · '+shape+' 조준 · 빗맞으면 '+Math.floor(spells[k][5]/2)+'</div>'+(!book&&study.aim==null?studyBtn('trial:4','3×3 조준 연습'):'');
  content+='<p>검증 과제 · '+challenge(k)+'<br>서로 다른 적 '+Math.min(3,notes[k]?.length||0)+' / 3'+(grade(k)===3?' · 숙련 완료':'')+'</p>';
  if(grade(k)>=2){
   const foes=notes[k].slice(0,3).map(id=>id.startsWith('solo')?enemies[Number(id.slice(4))][0]:heroes[Number(id.slice(4))]);
   content+='<div class="labHint">검증한 상대 · '+foes.join(' / ')+'</div>';
   const counter=spells[k][5]?'이동으로 범위를 벗어나거나 방벽을 남기세요.':spells[k][3]?'관통은 방벽을 무시합니다. 회복이나 묘지기를 활용하세요.':spells[k][2]?'관통 룬으로 방벽을 뚫으세요.':spells[k][4]?'회복량을 넘는 피해를 한 턴에 집중하세요.':'돌 룬으로 일반 피해를 막으세요.';
   content+='<div class="labHint">대응 · '+counter+'</div>'
  }
  if(study.combat){
   content+='<b>'+(canCast(k)?'✦ 지금 시전 가능':'현재 손패 또는 집중으로 시전 불가')+'</b>'
  }else{
   const chance=odds(deck.counts,k);
   content+='<div class="oddsLine">'+safeText(deck.name)+' · 첫 손패 <b>'+chance+'%</b></div>'+
    (+chance===0?'<span class="error">공방에서 '+runes[k[0]]+' 룬을 3장으로 늘리세요.</span>':'')+
    (book?studyBtn('trySpell','연구실에서 실험'):'')+studyBtn('setTarget',forge.open?'공방에 목표 적용':'덱 공방에 목표 고정',false,'gilded')
  }
 }
 const last=study.last;
 $('labNote').innerHTML='<div class="sigilMedal rank'+grade(k)+'">'+(k?sealIcon(k,known):icon('logo'))+'</div>'+
  '<div class="noteCaption">'+(k?grades[grade(k)]+(study.newKey===k?' · 새 기록':''):'연구 노트')+'</div>'+
  '<h2>'+(known?spells[k][0]:k?'미지의 주문':book?'검색 결과 없음':'첫 룬을 놓으세요')+'</h2>'+
  '<div class="noteBody">'+content+'</div>'+
  (!book&&last?'<div class="previous">직전 실험 · '+spells[last][0]+'<br>'+spellDesc(last)+'</div>':'')
}
function testCast(k){
 cancelAnimationFrame(labFrame);
 const canvas=$('labFx'),brush=canvas.getContext('2d'),start=performance.now();
 function frame(now){
  if(!canvas.isConnected)return;
  const t=Math.max(0,(now-start)/960);
  brush.clearRect(0,0,800,320);
  if(t>=1)return;
  playScore(scores[k].split('/')[0],[288,160,88],[512,160,88],t,-1,[...k].map(i=>pigment[i]),false,brush);
  labFrame=requestAnimationFrame(frame)
 }
 if(!quiet)labFrame=requestAnimationFrame(frame);
 sound('cast')
}
function studyAction(key,value){
 const i=Number(value);
 if(key==='closeStudy'){closeStudy();return}
 if(key==='inspect'){
  study.selected=value;
  for(const b of $('catalog').children)b.setAttribute('aria-pressed',b.dataset.click==='inspect:'+value);
  drawNote(value);
  if(matchMedia('(max-width: 768px)').matches)$('labNote').scrollIntoView({block:'nearest'});
  return
 }
 const k=study.tab==='book'?study.selected:currentKey();
 study.newKey=null;
 study.aim=null;
 switch(key){
 case 'trial':study.aim=i;break;
 case 'endTrial':break;
 case 'lab':case 'book':
  if(study.combat)return;
  if(key==='book'&&k){study.selected=k;study.query='';study.filter=''}
  study.tab=key;break;
 case 'free':case 'practice':
  study.hand=key==='practice'?fighter(0,30,false,(draft||chosen(forgeHero())).counts).hand:null;
  study.runes=[];break;
 case 'mix':
  study.runes.push(i);sound(['ember','rock','soul','leaf','tide','sun'][i]);break;
 case 'drop':study.runes.splice(i,1);break;
 case 'clearMix':study.runes=[];break;
 case 'experiment':
  if(!k)return;
  if(!notes[k])study.newKey=k;
  discover(k);
  if(study.goal===k)study.goal=null;
  study.last=study.cast;study.cast=k;study.selected=k;break;
 case 'tryClue':case 'trySpell':
  study.tab='lab';study.hand=null;study.goal=key==='tryClue'?k:null;study.runes=key==='tryClue'?[Number(k[0])]:[...k].map(Number);break;
 case 'setTarget':
  closeStudy();
  if(forge.open){
   draft.pin=k;draft.target=k;draft.dirty=true;$('target').value=k;refreshDeck()
  }else openForge(undefined,undefined,k);
  $('target').focus();return;
 default:return
 }
 drawStudy();
 if(key==='experiment')testCast(k);
 if(key==='trial'||key==='trySpell'||key==='tryClue'||key==='lab'||key==='book')studyDialog.scrollTop=0
}
