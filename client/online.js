'use strict';
let room=null;
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const invitation=code=>'https://runevow.newghat32.chatgpt.site/#join='+code;
function openInvitation(){
 if(room||!location.hash.startsWith('#join='))return;
 closeForge();
 const code=location.hash.slice(6).toUpperCase();
 history.replaceState(null,'',location.pathname+location.search);
 lobby();
 if(code.length!==8||![...code].every(c=>alphabet.includes(c))){
  modal.querySelector('.error').textContent='잘못된 초대 링크입니다. 친구에게 새 링크를 요청하세요.';return
 }
 connectRoom(code)
}
function lobby(message=''){
 view='lobby';
 modal.innerHTML=action('close','닫기','close').replace('class="icon"','class="icon close"')+
  '<h1>친구 대전</h1><p class="desc">1 대 1　·　2승 선취　·　결투 사이 각인 선택</p>'+
  '<p class="error" role="alert">'+message+'</p>'+
  stack(btn('host','방 만들기','primary'))+
  '<form id="join"><label for="code">초대 코드</label><input id="code" maxlength="12" spellcheck="false" autocomplete="off" placeholder="8자리 코드" required><button class="secondary">입장</button></form>'+
  '<p class="desc">방을 만들고 초대 링크를 친구에게 보내세요.<br>첫 룬 8초 · 시전 16초 · 각인 24초<br>같은 탭에서 새로고침하면 재접속합니다.</p>'+
  '<small>두 사람이 캐릭터를 고르고 준비하면 시작합니다. 방은 30분 동안 활동이 없으면 만료됩니다.</small>';
 if(!modal.open)modal.showModal();
 $('join').onsubmit=e=>{
  e.preventDefault();const code=$('code').value.toUpperCase().replace(/[\s-]/g,'');
  if(code.length!==8||![...code].every(c=>alphabet.includes(c))){modal.querySelector('.error').textContent='초대 코드 8자리를 확인해 주세요.';return}
  connectRoom(code)
 }
}
function pending(text){
 view='pending';
 modal.innerHTML='<h1>'+text+'</h1><p class="desc">연결을 확인하고 있습니다.</p>'+stack(btn('leave','취소'))
}
const heroes=kits.map(k=>k.name);
function kitText(id,charges,available=true){
 const k=kits[id];
 return '<section class="traits"><b>'+icon('shield')+k.passive+'<small>패시브 · '+(charges??k.limit)+'회</small></b>'+
 '<div>'+k.when+' '+desc(k.bonus)+' 추가</div>'+
 '<b>'+icon('star')+k.spell+'<small>전용 · '+(available?'1회':'소진')+'</small></b>'+
 '<div>'+desc(k.power)+'</div></section>'
}
function leaveRoom(error=''){
 const r=room;room=null;
 if(r){
  clearInterval(r.clock);clearTimeout(r.timer);
  if(r.code&&!error)request(r,{op:'leave'}).catch(()=>{});
  sessionStorage.removeItem('duelRoom');anim=null;g=r.solo;
 }
 view='';modal.close();closeStudy();closeForge();if(r?.fromHome||!r&&!$('home').hidden)homeScreen();else render();if(error)lobby(error)
}
function connectRoom(invite,resume){
 if(room)return;
 const r=room={fromHome:!$('home').hidden,solo:g,token:resume||crypto.randomUUID(),code:invite,version:0,session:0};
 if(!modal.open)modal.showModal();
 pending(invite?'방에 입장하는 중':'방을 만드는 중');
 r.clock=setInterval(tick,200);
 sync({op:invite?'join':'create',face:editing?candidate:library.hero})
}
async function request(r,body){
 const res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
 body:JSON.stringify({...body,code:r.code,token:r.token}),signal:AbortSignal.timeout(7000)});
 if(res.status>=500)throw Error();
 return res.json()
}
async function sync(body={op:'poll'}){
 const r=room;if(!r)return;
 clearTimeout(r.timer);
 const n=++r.session;
 try{
  const packet=await request(r,body.op==='poll'&&!anim?{...body,version:r.version}:body);
  if(room!==r||n!==r.session)return;
  if(packet.error){leaveRoom(packet.error);return}
  r.fail=0;
  $('retryMsg')?.remove();
  if(packet.unchanged){r.timer=setTimeout(()=>sync(),g.online?750:1200);return}
  if(packet.state&&anim&&body.op==='poll'){r.timer=setTimeout(()=>sync(),400);return}
  const changed=packet.version!==r.version;
  Object.assign(r,{version:packet.version,code:packet.code,host:packet.host,faces:packet.faces});
  sessionStorage.setItem('duelRoom',JSON.stringify([r.code,r.token]));
  if(!packet.state){
   if(changed||body.op!=='poll')waitingRoom(packet)
  }else{
   const fresh=!g.online||packet.state.seq!==g.seq;
   if((fresh&&!anim)||body.op==='action'){
    if(!fresh)packet.fx=null;
    r.waiting=packet.waiting;
    receive(packet)
   }
   if(packet.state.step==='done'){sessionStorage.removeItem('duelRoom');return}
  }
  r.timer=setTimeout(()=>sync(),packet.state?750:1200)
 }catch(e){
  if(room!==r||n!==r.session)return;
  r.fail=(r.fail||0)+1;
  if(r.fail>=5){leaveRoom('서버 연결에 실패했습니다. 네트워크를 확인하고 다시 입장하세요.');return}
  if(modal.open){if(!$('retryMsg'))modal.insertAdjacentHTML('beforeend','<p id="retryMsg" class="error">연결 복구 중…</p>')}
  else toast('연결 복구 중…');
  r.timer=setTimeout(()=>sync(body),1200)
 }
}
function submit(kind,data){
 if(!room||room.waiting||!g.online)return;
 room.waiting=true;
 sync({op:'action',seq:g.seq,kind,data,tactic:g.step==='cast'?g.tactic:undefined,special:kind==='play'&&!!g.special});
 if(g.step==='reward')duelDialog();else render()
}
function waitingRoom(p){
 room.packet=p;
 view='pending';
 const me=p.host?0:1,ready=p.ready[me];
 const seats=[me,1-me].map(i=>{
  const empty=i>=p.count;
  const id=p.faces[i];
  return '<article class="player"><div class="seat">'+(empty?'<div class="seatEmpty">+</div>':portrait(id))+
   '<b>'+(i===me?'나':'친구')+' · '+(i?'도전자':'방장')+'</b><strong>'+(empty?'친구 대기 중':heroes[id]+' · '+kits[id].role)+'</strong>'+
   '<span class="'+(p.ready[i]?'on':'')+'">'+(empty?'빈자리':p.ready[i]?'준비 완료':'선택 중')+'</span></div>'+
   (empty?'<div class="vacant">초대 링크를 친구에게 보내세요.<br>입장하면 두 캐릭터의 능력을 비교할 수 있습니다.</div>':kitText(id))+'</article>'
 }).join('');
 const focused=document.activeElement?.dataset.click;
 modal.innerHTML='<div class="lounge"><div class="lobbyHead"><h1>결투 대기실</h1><div class="line"><b>'+p.code+'</b>'+btn('copy','초대 링크 복사')+'</div></div>'+
 '<input id="invite" readonly aria-label="초대 링크" value="'+invitation(p.code)+'">'+
 '<div id="heroes">'+heroes.map((name,i)=>'<button data-click="face:'+i+'" aria-pressed="'+(p.faces[me]===i)+'" '+(ready?'disabled':'')+'>'+portrait(i)+'<span>'+name+'</span></button>').join('')+'</div>'+
 '<div class="duo" aria-live="polite">'+seats+'</div>'+
 deckBar(p.faces[me],ready,p.ownDeck)+
 stack(btn('leave','나가기')+btn(ready?'unready':'ready',ready?'준비 취소':'준비 완료','primary'))+'</div>';
 $('invite').onclick=()=> $('invite').select();
 if(!modal.open)modal.showModal();
 if(focused?.startsWith('face:'))modal.querySelector('[data-click="'+focused+'"]')?.focus({preventScroll:true})
}
function receive(packet){
 const r=room,state=packet.state;
 if(!state?.online||!['open','cast','reward','done'].includes(state.step)||state.me?.hand?.length!==5||!Number.isInteger(state.seq))throw Error('Invalid state');
 if(g.online&&state.seq<g.seq)return;
 r.waiting=packet.waiting;r.end=Date.now()+packet.ms;
 if(anim){anim=null}
 closeStudy();closeForge();hideHome();modal.close();view='';
 function apply(){
  if(room!==r)return;
  const tied=state.round>g.round&&state.result==='무승부';
  if(!g.online)for(const hit of [...state.log].reverse())recordCombat(hit,'hero'+state.rival);
  g=state;render();tick();
  if(tied)toast('무승부 · 같은 각인으로 재결투');
  if(g.step==='reward'||g.step==='done')duelDialog();
  else sound(g.step==='cast'?'lock':'join')
 }
 if(packet.fx&&g.online){
  const hit=packet.fx;
  recordCombat(hit,'hero'+state.rival);
  $('summary').innerHTML='<strong>'+(hit.a.signature||hit.a.name)+'</strong><span>상대 · '+(hit.b.signature||hit.b.name)+'</span>';
  $('notice').innerHTML='';$('cast').disabled=true;
  animateCast(hit,apply)
 }else apply()
}
function tick(){
 if(!room||!g.online)return;
 const time=Math.min(({reward:24,cast:16,open:8,done:0})[g.step],Math.max(0,Math.ceil((room.end-Date.now())/1000)));
 document.querySelectorAll('.clock').forEach(el=>{el.textContent=time+'초';el.classList.toggle('urgent',time<=3)})
}
function duelDialog(){
 view='versus';
 const score=g.score.join('　:　');
 const ended=g.step==='done';
 let content='';
 if(ended){
  content='<h1>대전 '+g.result+'</h1><p class="desc">2승 선취　·　'+score+'</p>'+stack(btn('leave','순례로 돌아가기','primary')+btn('log','마지막 결투 기록'));
  sound(g.result==='승리'?'win':'defeat')
 }else{
  content='<h1>결투 '+g.result+'　'+score+'</h1><p class="desc">다음 결투의 각인을 선택하세요　<b class="clock"></b></p>';
  if(room.waiting)content+='<p class="desc">선택 완료 · 친구를 기다리는 중</p>';
  else content+=(g.canRoll?'<p class="desc">패자 보너스 · 후보 하나를 한 번 바꿀 수 있습니다.</p>':'')+
   group(g.options.map(i=>relicCard(i,'take:'+i)))+'<p class="desc">시간이 지나면 첫 번째 각인을 선택합니다.</p>';
  content+=stack(btn('quit','대전 나가기','link'))
 }
 modal.innerHTML=content;if(!modal.open)modal.showModal();tick()
}
function duelHud(){
 $('route').innerHTML='<b>'+g.round+'번째 결투　'+g.score.join(' : ')+'</b><span>2승 선취　·　<span class="clock"></span></span>';
 $('route').dataset.click='duelInfo';
 if(g.step==='open')$('summary').querySelector('span').textContent=g.picks.length?desc(magic(g,g.me,g.picks)):'시간 초과 시 첫 카드가 공개됩니다';
 if(room.waiting){
  $('cast').disabled=true;$('undo').disabled=true;
  $('cast').textContent='상대 대기 중';$('summary').innerHTML='<strong>선택 완료</strong><span>친구의 선택을 기다리는 중입니다.</span>';
  for(const el of document.querySelectorAll('.card,.slot,[data-click="swap"]'))el.disabled=true
 }
 const k=kits[g.hero],can=g.available&&g.step==='cast'&&!room.waiting;
 const status=!g.available?'사용 완료':room.waiting?'대기 중':g.special?'적용 중 · 취소':can?'추가':'공개 후 사용';
 const passive=g.picks.length&&magic(g,g.me,g.picks).passive;
 $('notice').innerHTML='<div class="skills">'+btn('duelInfo',(fog(g)?'안개 '+fog(g)+' · ':'')+k.passive+' '+g.charges+'/'+k.limit+(passive?' 발동':''),passive?'procced':'')+
 '<button class="invoke" data-click="invoke" aria-pressed="'+!!g.special+'" '+(can?'':'disabled')+' title="'+desc(k.power)+'">'+k.spell+' · '+status+'</button></div>';
 tick()
}
function onlineAction(key,i){
 if(key==='online'){lobby();return true}
 if(key==='face'){
  modal.querySelector('[data-click="ready"]').disabled=true;
  sync({op:'choose',face:i});return true
 }
 if(key==='ready'||key==='unready'){
  modal.querySelectorAll('[data-click="forge"],#heroes button,[data-click="ready"],[data-click="unready"]').forEach(b=>b.disabled=true);
  sync({op:'ready',value:key==='ready',deck:chosen(room.packet.faces[room.host?0:1]).counts});return true}
 if(key==='host'){connectRoom();return true}
 if(key==='leave'){leaveRoom();return true}
 if(key==='copy'){
  const fallback=()=>{if($('invite')){$('invite').select();modal.querySelector('[data-click=copy]').textContent='선택한 링크 복사하기'}};
  if(!navigator.clipboard)fallback();
  else navigator.clipboard.writeText(invitation(room.code)).then(()=>{if($('invite'))modal.querySelector('[data-click=copy]').textContent='링크 복사 완료'}).catch(fallback);return true
 }
 if(!g.online)return false;
 if(key==='invoke'){
  if(!room.waiting&&g.available&&g.step==='cast'){g.special=!g.special;sound('seal');render()}
  return true
 }
 if(key==='quit'){
  view='quit';modal.innerHTML='<h1>대전에서 나갈까요?</h1><p class="desc">두 사람의 대전이 종료됩니다.</p>'+stack(btn('close','계속하기')+btn('leave','나가기'));
  if(!modal.open)modal.showModal();return true
 }
 if(key==='take'||key==='roll'){submit(key,i);return true}
 if(key==='go'){
  if(g.picks.length&&!g.swap)submit('play',g.picks.slice());return true
 }
 if(['card','undo','swap'].includes(key)&&room.waiting)return true;
 if(key==='card'&&g.swap){submit('swap',i);return true}
 return false
}
