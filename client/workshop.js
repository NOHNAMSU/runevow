'use strict';
const presets=[
 ['새벽의 방진',[2,4,2,3,2,5],'15'],['별을 부르는 불',[5,4,3,2,2,2],'012'],
 ['쌍시위',[3,3,3,3,3,3],'05'],['붉은 반격',[4,4,3,2,2,3],'01'],
 ['살아 있는 성채',[2,5,2,4,3,2],'13'],['검은 정원',[2,2,5,4,2,3],'23'],
 ['장송 행렬',[3,2,4,2,4,3],'224'],['밀려오는 내일',[3,2,3,2,5,3],'44']
].map(([name,counts,target])=>({name,counts,target}));
const libraryKey='runevow.decks.v1';
function handleMenu(key){
 switch(key){
 case 'home':homeScreen();break;
 case 'prepare':sound('lock');prepare();break;
 case 'resume':hideHome();render();break;
 case 'prevHero':case 'nextHero':
  library.hero=(library.hero+(key==='prevHero'?7:1))%8;
  persistLibrary(library);homeScreen();sound('tap');break;
 case 'homeSound':case 'homeMotion':
  if(key==='homeSound')muted=!muted;else quiet=!quiet;
  save();sound('tap');homeScreen();break;
 case 'forge':openForge();break;
 case 'exportDeck':openForge(-1,{name:'순례 · '+heroes[g.hero],counts:g.build||balanced,target:presets[g.hero].target});break;
 default:return false
 }
 return true
}
let library={slots:[],active:null,hero:0},draft,editing=false;
const forge=$('forge');
const spellIds=Object.keys(spells).sort((a,b)=>a.length-b.length||a.localeCompare(b));
function validSlot(d){
 return d&&typeof d.name==='string'&&d.name.length<=20&&validDeck(d.counts)&&spellIds.includes(d.target);
}
try{
 const data=JSON.parse(localStorage.getItem(libraryKey));
 if(data&&Array.isArray(data.slots)&&Number.isInteger(data.hero)&&kits[data.hero]){
  library={slots:data.slots.slice(0,8).map(d=>validSlot(d)?d:null),active:Number.isInteger(data.active)?data.active:null,hero:data.hero};
 }
}catch{}
function persistLibrary(next){
 try{localStorage.setItem(libraryKey,JSON.stringify(next));library=next;return true}
 catch{if($('forgeMsg'))$('forgeMsg').textContent='저장 공간을 확인한 뒤 다시 시도하세요.';return false}
}
function deckAt(index){return index<8?presets[index]:library.slots[index-8]}
function chosen(hero){return deckAt(library.active??hero)||presets[hero]}
const safeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function deckBar(hero,locked=false,counts){
 const deck=chosen(hero);
 return '<div class="deckBar"><div><b>출전 덱　'+(locked?'확정':safeText(deck.name))+'</b><div>'+
 (counts||deck.counts).map((n,i)=>runeText(i)+' '+n).join('　')+'</div></div>'+
 (locked?'시리즈 동안 고정':btn('forge','덱 선택 · 편집'))+'</div>';
}
function hideHome(){
 if(!room)sessionStorage.playing='yes';
 $('home').hidden=true;$('game').inert=false;
}
function homeScreen(){
 sessionStorage.removeItem('playing');
 modal.close();view='';editing=false;
 const id=library.hero,k=kits[id],d=chosen(id);
 const resume=kits[g.hero]&&!['lost','won','pilgrim'].includes(g.phase);
 $('game').inert=true;$('home').hidden=false;
 const choice=(cmd,ico,title)=>btn(cmd,icon(ico)+title,'menuItem');
 $('home').innerHTML='<div class="hTools">'+action('homeSound','효과음',muted?'mute':'volume')+action('homeMotion',quiet?'전체 연출 켜기':'간소화 연출 켜기',quiet?'lock':'star')+action('help','게임 방법','help')+'</div>'+
 '<div class="landing"><div class="menu"><div class="crest">'+icon('logo')+'</div><h1>RUNEVOW</h1><div class="kTitle">룬 바 우</div>'+
 '<div class="menuList">'+(resume?choice('resume','fire','순례 계속 · '+(g.stage+1)+' / 6'):'')+
 choice('prepare','logo',resume?'새 순례':'순례 시작')+choice('online','shield','친구 대전')+choice('lab','star','마법 연구실')+choice('book','book','마법서')+choice('forge','stone','덱 공방')+'</div></div>'+
 '<div class="showcase"><div class="effigy">'+$('dial').innerHTML+portrait(id)+'</div><div class="heroSwitch">'+
 btn('prevHero','〈','cycle')+'<div><span>'+k.role+'　·　'+k.spell+'</span><strong>'+k.name+'</strong></div>'+btn('nextHero','〉','cycle')+'</div>'+
 btn('forge',icon('stone')+safeText(d.name)+'　·　18장','deckLink')+'</div></div>';
 $('home').querySelectorAll('.cycle').forEach((b,i)=>b.ariaLabel=i?'다음 캐릭터':'이전 캐릭터');
 document.body.classList.toggle('spinless',quiet);
}
function prepare(){
 editing=true;candidate=library.hero;show('pilgrim')
}
// Count weighted five-card hands, including recipes with repeated runes.
function odds(counts,key){
 const ways=[1,0,0,0,0,0];
 counts.forEach((n,i)=>{
  const min=key.split(String(i)).length-1;
  for(let total=5;total>=0;total--){
   let sum=0,c=1;
   for(let take=0;take<=Math.min(total,n);take++){
    if(take>=min)sum+=ways[total-take]*c;
    c=c*(n-take)/(take+1)
   }
   ways[total]=sum
  }
 });
 return (100*ways[5]/8568).toFixed(1)
}
function spellDesc(key){
 const [,hit,guard,pierce,heal,fall]=spells[key];
 return desc({hit,guard,pierce,heal,fall})
}
function forgeHero(){return room?.packet?room.packet.faces[room.host?0:1]:editing?candidate:library.hero}
function openForge(index=library.active??forgeHero(),source,pin){
 const d=source||deckAt(index)||presets[forgeHero()];
 draft={...d,index,counts:[...d.counts],past:[],base:d.counts,pin};
 if(pin){draft.target=pin;draft.dirty=pin!==d.target}
 forge.innerHTML='<div class="forgeTitle"><h1>덱 공방</h1>'+btn('exitForge','닫기')+'</div>'+
 '<div class="bench"><section><label for="library">덱 선택</label><select id="library"></select>'+
 '<label for="deckName">덱 이름</label><input id="deckName" maxlength="20">'+
 '<div class="rowBtns">'+btn('copyDeck','복사')+btn('deleteDeck','삭제')+'</div>'+
 '<p id="synergy"></p></section><section><div class="forgeTitle"><b>룬 구성　18 / 18</b>'+btn('undoDeck','되돌리기')+'</div><div id="stones"></div><p id="forgeHint"></p></section>'+
 '<section><label for="target">목표 주문</label><select id="target"></select><div id="analysis"></div>'+btn('lab','목표 주문 실험')+btn('sample','첫 손패 연습')+'<div id="sample"></div></section></div>'+
 '<div id="forgeMsg" role="status"></div><div class="rowBtns">'+btn('resetDeck','추천 덱')+btn('useDeck','이 덱으로 준비','primary')+'</div>';
 $('library').innerHTML=[...presets,...library.slots].map((s,i)=>s?'<option value="'+i+'">'+(i<8?heroes[i]:'내 덱 '+(i-7))+' · '+safeText(s.name)+'</option>':'').join('')+(index<0?'<option value="-1">새 덱</option>':'');
 $('library').value=index;
 $('library').onchange=e=>{
  const target=Number(e.target.value);
  const onlyPin=draft.pin&&draft.name===d.name&&draft.counts.every((n,i)=>n===d.counts[i]);
  if(!onlyPin&&!discardDraft()){e.target.value=index;return}
  openForge(target,undefined,draft.pin)
 };
 $('deckName').value=d.name;
 $('deckName').oninput=e=>{draft.name=e.target.value;draft.dirty=true;refreshDeck()};
 $('target').innerHTML=spellIds.map(k=>'<option value="'+k+'">'+spells[k][0]+' · '+[...k].map(i=>runes[i]).join('+')+'</option>').join('');
 $('target').value=draft.target;
 $('target').onchange=e=>{draft.pin=undefined;draft.target=e.target.value;draft.dirty=true;refreshDeck()};
 const hero=kits[forgeHero()];
 $('synergy').textContent=hero.name+' · '+hero.passive+'\n'+hero.when+' '+desc(hero.bonus)+' 추가';
 refreshDeck();
 if(!forge.open)forge.showModal();
}
function refreshDeck(){
 const {counts,target,index,swap}=draft;
 const focus=document.activeElement?.dataset.click;
 $('stones').innerHTML=counts.map((n,i)=>{
  const can=swap!=null&&swap!==i;
  const control=(sign,disabled)=>'<button aria-label="'+runes[i]+(sign==='+'?' 추가':' 빼기')+'" data-click="adjust:'+i+sign+'" '+(disabled?'disabled':'')+'>'+sign+'</button>';
  return '<div class="stoneTile '+(swap===i?'marked':'')+'"><div class="tileArt '+(i>2?'sea':'')+'" style="--pos:'+i%3*50+'%">'+runeText(i)+'</div><div>'+
   control('−',n<=2||can&&draft.sign==='−')+'<strong>'+n+'</strong>'+control('+',n>=5||can&&draft.sign==='+')+'</div></div>'
 }).join('');
 if(focus)forge.querySelector('[data-click="'+focus+'"]')?.focus({preventScroll:true});
 $('forgeHint').textContent=swap==null?'룬마다 2~5장 · 한 장씩 맞교환합니다.':runes[swap]+' '+draft.sign+'1 · 대신 '+(draft.sign==='+'?'뺄 룬의 −':'넣을 룬의 +')+' 선택';
 $('forgeMsg').textContent=index<8?'추천 덱을 수정하면 개인 슬롯에 저장합니다.':'개인 덱 '+library.slots.filter(Boolean).length+' / 8';
 const diff=(odds(counts,target)-odds(draft.base,target)).toFixed(1);
 $('analysis').innerHTML='<p>'+names(target)+'</p>'+spellDesc(target)+'<p>첫 손패 완성률<strong>'+odds(counts,target)+'%</strong>'+(+diff?(diff>0?'+':'')+diff+'%p':'')+'</p><div>같은 룬이 3장 필요한 잠긴 주문<br>'+ (counts.map((n,i)=>n<3?spells[String(i).repeat(3)][0]:'').filter(Boolean).join(' · ')||'없음')+'</div>';
 $('sample').textContent='';
 forge.querySelector('[data-click="deleteDeck"]').disabled=index<8;
 forge.querySelector('[data-click="undoDeck"]').disabled=!draft.past.length&&swap==null;
 const use=forge.querySelector('[data-click="useDeck"]');
 use.disabled=swap!=null||!draft.name.trim();
 use.textContent=draft.dirty?'저장하고 준비':'이 덱으로 준비';
}
function discardDraft(){return !draft?.dirty||confirm('저장하지 않은 변경을 버릴까요?')}
function closeForge(){forge.close();draft=null}
forge.oncancel=e=>{e.preventDefault();if(discardDraft())closeForge()};
function forgeAction(key,v){
 const d=draft;
 if(key==='exitForge'){if(discardDraft())closeForge();return}
 if(key==='adjust'){
  const i=Number(v[0]),sign=v[1];
  if(d.swap==null){d.swap=i;d.sign=sign}
  else{
   if(d.swap!==i){
    d.past.push([...d.counts]);d.dirty=true;
    const delta=sign==='+'?1:-1;
    d.counts[i]+=delta;d.counts[d.swap]-=delta;
   }
   d.swap=null
  }
  sound(['ember','rock','soul','leaf','tide','sun'][i])
 }
 if(key==='undoDeck'){
  if(d.swap!=null)d.swap=null;else if(d.past.length)d.counts=d.past.pop()
 }
 if(key==='resetDeck'){if(discardDraft())openForge(forgeHero(),undefined,d.pin);return}
 if(key==='sample'){
  const hand=fighter(0,30,false,d.counts).hand;
  $('sample').innerHTML=hand.map(runeText).join(' · ');return
 }
 if(['useDeck','copyDeck','deleteDeck'].includes(key)){
  const slots=library.slots.slice();
  let active=d.index;
  if(key==='deleteDeck'){
   if(!confirm('이 개인 덱을 삭제할까요?'))return;
   slots[active-8]=null;active=library.active===active?null:library.active
  }else{
   if(!validSlot(d)||!d.name.trim()||d.swap!=null){$('forgeMsg').textContent='룬 교환을 마치고 덱 이름을 입력하세요.';return}
   if(key==='copyDeck'||active<0||active<8&&d.dirty){
    active=Array.from({length:8},(_,i)=>i+8).find(i=>!slots[i-8]);
    if(active==null){$('forgeMsg').textContent='개인 슬롯이 가득 찼습니다. 기존 덱을 선택해 편집하세요.';return}
   }
   if(active>=8)slots[active-8]={name:key==='copyDeck'?d.name.trim().slice(0,16)+' 복사':d.name.trim(),counts:d.counts,target:d.target}
  }
  if(!persistLibrary({...library,slots,active:key==='copyDeck'?library.active:active,hero:forgeHero()}))return;
  sound('seal');
  if(key==='copyDeck'){openForge(active);return}
  closeForge();
  if(room?.packet)waitingRoom(room.packet);
  else if(editing)show('pilgrim');
  else if(!$('home').hidden)homeScreen();
  else if(['lost','won'].includes(g.phase))show(g.phase);
  return
 }
 refreshDeck()
}
function tradePanel(){
 const d=g.build||balanced;
 return '<h1>순례 덱 조정</h1><p class="desc">이번 순례에서만 한 장을 바꿀 수 있습니다.</p>'+
 ['뺄 룬','넣을 룬'].map((label,j)=>'<label>'+label+'<select id="trade'+j+'">'+d.map((n,i)=>(j?n<5:n>2)?'<option value="'+i+'">'+runes[i]+' · '+n+'장</option>':'').join('')+'</select></label>').join('')+
 stack(btn('skipTrade','그대로 진행')+btn('trade','교환하고 진행','primary'))
}
