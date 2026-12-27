'use strict';
const spells=[
  {name:'물레창',cost:3,damage:6,width:.24,time:.5,color:'#80ffe2',art:'M21 55L96 16 74 35 79 24 65 20 96 16M44 48Q6 42 57 29T108 6'},
  {name:'잔물결',cost:1,damage:2,width:.64,time:.4,color:'#87cbff',art:'M24 39Q58 58 69 23T101 25Q78 17 77 34T35 49M29 31Q55 44 62 21M58 54Q80 54 90 41'},
  {name:'여울매듭',cost:1,damage:2,color:'#ffbb69',art:'M64 6L88 47H40ZM64 58L40 17H88ZM64 22L74 38H54Z'}
];
const cards=spells.map(({name,cost,color,art,damage},i)=>{
  const button=document.createElement('button');
  button.className='card';
  button.innerHTML=`<span>${i+1}</span><em>◆ ${cost}</em>
  <svg viewBox="0 0 128 64" aria-hidden="true" style="color:${color}">
  <circle cx="64" cy="32" r="28" fill="none" stroke="currentColor" opacity=".36"/>
  <path d="M8 32H120M64 0V64" stroke="currentColor" opacity=".2"/>
  <path d="${art}" stroke="currentColor" stroke-width="2" fill="none" style="filter:drop-shadow(0 0 4px currentColor)"/></svg>
  <strong>${name}</strong><footer>${['정밀','광폭','함정'][i]} · 피해 ${damage}</footer>`;
  button.onclick=()=>choose(i);
  $('deck').append(button);
  return button;
});
const px=player.actor.position,ex=bot.actor.position;
const menu=$('menu'), held=new Set();
const clamp=x=>Math.max(-4,Math.min(4,x));
let hp,enemyHP,round,runes,phase,elapsed,selected,aim,shot,aiDir,turnAt;
let clock=0,burst=2,started=false,remaining,notice='',until=0;
function setPhase(value){
  phase=value;
  elapsed=0;

  $('deck').style.display=value==='select'?'flex':'none';
  $('runes').style.display=value==='select'?'block':'none';
  $('pointer').hidden=!['aim','place'].includes(value);
  renderer.domElement.style.cursor=$('pointer').hidden?'default':'none';
  cards.forEach((card,i)=>card.disabled=spells[i].cost>runes||(i===2&&trap.visible));
  $('runes').textContent='룬　'+'◆ '.repeat(runes)+'◇ '.repeat(4-runes);
  $('round').textContent='제 '+round+' 라운드';
  $('keys').textContent=({
    select:'1 · 2 · 3   카드 선택　 /　 Esc   도움말',
    place:'대상에서 1m 이상 떨어진 곳 클릭　 ·　 우클릭 취소',
    aim:'마우스 또는 ← → 조준　 ·　 클릭 또는 Enter 발사',
    defend:'A  /  D　또는　←  /  →　좌우 이동',
    incoming:'A  /  D　붉은 경로를 벗어나세요'
  })[value]||'';
}
function attackTurn(){
  round++;runes=4;remaining=16;
  trap.visible=false;
  setPhase('select');
}
function reset(){
  hp=enemyHP=24;round=0;started=false;notice='';
  px.x=ex.x=0;
  bolt.visible=warning.visible=false;
  burst=2;
  attackTurn();
}
function choose(i){
  if(phase!=='select'||cards[i].disabled)return;
  try { if(window.AudioContext)audio??=new AudioContext(); } catch { /* Silent play is supported. */ }
  sound('arenaSelect');
  selected=i;aim=ex.x;started=true;
  setPhase('place');
}
function announce(msg,time=.8){
  notice=msg;until=clock+time;
}
function confirmTarget(){
  if(phase==='aim') return launch(false);
  if(phase!=='place')return;
  if(selected===2){
    if(Math.abs(aim-ex.x)<1){
      announce('상대와 1m 이상 거리를 두세요');return;
    }
    trap.position.x=aim;trap.visible=true;
    runes--;setPhase('select');
  }else{
    runes-=spells[selected].cost;
    aiDir=ex.x>0?-1:1;
    turnAt=.4+rand()*.9;
    setPhase('prepare');
  }
}
function cancel(){
  if(phase==='place') setPhase('select');
}
function launch(enemy){
  const spell=spells[selected];
  shot={enemy,spell,x:enemy?ex.x:px.x,target:aim};
  bolt.rotation.y=Math.atan((aim-shot.x)/(enemy?12:-12));
  sound(enemy?'arenaIncoming':'arenaCast');
  bolt.visible=true;
  tail.material.color.set(enemy?fire:light);
  tail.position.z=enemy?-1:1;
  tail.rotation.x=enemy?Math.PI/2:-Math.PI/2;
  core.scale.set(spell.width, .16, .42).multiplyScalar(1/.16);
  if(enemy){
    warning.visible=true;
    warning.scale.x=(spell.width+.32)*2;
    warning.position.x=aim;
  }

  setPhase(enemy?'incoming':'outgoing');

}
function damage(enemy,amount,source){
  const p=enemy?ex:px;
  if(enemy)enemyHP=Math.max(0,enemyHP-amount);
  else hp=Math.max(0,hp-amount);
  sound('arenaHit');
  burst=0;
  sparks.forEach((s,i)=>{
    s.position.set(p.x,1,p.z);
    s.material.color.set(enemy?light:fire);
    s.userData.velocity=new THREE.Vector3(Math.sin(i*7)*3,rand()*5-1,Math.cos(i*7)*2);
  });
  const [x,y]=project(p.x,2.3,p.z);
  Object.assign($('float').style,{left:x+'px',top:y+'px'});
  $('float').textContent='−'+amount;
  announce(source+' 적중　−'+amount);
  if(!hp||!enemyHP){
    bolt.visible=warning.visible=false;
    setPhase('end');
    pause();
  }
}
function impact(){
  bolt.visible=warning.visible=false;
  const {enemy,target,spell}=shot;
  const p=enemy?px:ex;
  if(Math.abs(p.x-target)<=spell.width+.32) damage(!enemy,spell.damage,spell.name);
  else announce(enemy?'회피 성공':'빗나감',.88);
  if(phase!=='end') setPhase(enemy?'recover':'counter');
}
function pause(){
  const end=phase==='end';
  $('heading').textContent=end?(hp?'승리 · 서약의 여울':'패배 · 서약의 여울'):'서약의 여울';
  $('summary').textContent=end?round+' 라운드　·　네린 '+hp+'　/　도란 '+enemyHP:'1대1 조준 · 회피 연습';
  $('resume').hidden=end;
  held.clear();
  menu.showModal();
}
$('resume').onclick=()=>menu.close();
$('again').onclick=()=>{menu.close();reset()};
$('options').onclick=pause;
menu.oncancel=e=>{if(phase==='end')e.preventDefault()};
addEventListener('blur',()=>{if(!menu.open&&started)pause()});
addEventListener('keydown',e=>{
  if(menu.open)return;
  if(e.key==='Enter'||e.key.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;
  held.add(e.code);
  if(e.key==='Escape'){ e.preventDefault(); return phase==='place'?cancel():pause(); }
  if(['1','2','3'].includes(e.key)) choose(Number(e.key)-1);
  if(e.key==='Enter')confirmTarget();
});
addEventListener('keyup',e=>held.delete(e.code));
function mouse(e){
  if(phase!=='aim'&&phase!=='place')return;
  // Invert the perspective projection along the opposing bridge.
  let lo=-4,hi=4;
  for(let i=0;i<14;i++){
    const mid=(lo+hi)/2;
    if(project(mid,selected===2?0:1,-12)[0]<e.clientX)lo=mid;
    else hi=mid;
  }
  aim=(lo+hi)/2;
}
renderer.domElement.onpointermove=mouse;
renderer.domElement.onpointerdown=e=>{
  if(e.button===2)return cancel();
  if(e.button===0){mouse(e);confirmTarget()}
};
$('field').oncontextmenu=e=>e.preventDefault();
function update(dt){
  clock+=dt;elapsed+=dt;burst+=dt;
  const dir=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'));
  if(phase==='aim'||phase==='place')aim=clamp(aim+dir*dt*5);
  if(phase==='aim'||phase==='outgoing'){
    if(ex.x*aiDir>=3.96||elapsed>turnAt){
      aiDir*=-1;turnAt=elapsed+.45+rand();
    }
    ex.x=clamp(ex.x+aiDir*dt*4);
    if(trap.visible&&Math.abs(ex.x-trap.position.x)<=.48){
      trap.visible=false;
      damage(true,2,'여울매듭');
    }
  }
  if(phase==='defend'||phase==='incoming')px.x=clamp(px.x+dir*dt*4);
  switch(phase){
    case 'select': case 'place':
      if(started&&(remaining-=dt)<=0) setPhase('counter');
      break;
    case 'prepare': if(elapsed>=.8)setPhase('aim');break;
    case 'aim': if(elapsed>=3)launch(false);break;
    case 'counter':
      if(elapsed>=1){
        selected=round%3===0?1:0;
        sound('arenaAlert');
        setPhase('defend');
      }
      break;
    case 'defend':
      if(elapsed>=1.6){
        aim=clamp(px.x+dir*(.35+rand()*1.45));
        launch(true);
      }
      break;
    case 'incoming': case 'outgoing':{
      const t=Math.min(1,elapsed/shot.spell.time);
      bolt.position.set(shot.x+(shot.target-shot.x)*t,1,shot.enemy?-12+12*t:-12*t);
      if(t>=1)impact();
      break;
    }
    case 'recover': if(elapsed>=1)attackTurn();break;
  }
  for(const s of sparks){
    s.visible=burst<.55;
    if(s.visible){
      s.position.addScaledVector(s.userData.velocity,dt);
      s.userData.velocity.y-=dt*10;
    }
  }
}
function paint(dt){
  const defending=['defend','incoming','recover'].includes(phase);
  const close=['prepare','aim','outgoing','place'].includes(phase);
  const blend=1-Math.exp(-dt*8);
  // Keep both edges visible while dodging, then return behind the player.
  const dx=defending?0:px.x*1.55+1.25;
  camera.position.lerp(new THREE.Vector3(dx,defending?4.4:2.72,defending?Math.max(7.2,11.6/camera.aspect):(close?4.2:5.6)+Math.max(0,1.5-camera.aspect)*6),blend);
  camera.lookAt(0,defending?0:.48,-12);
  camera.updateMatrixWorld();
  water.material.uniforms.t.value=clock;
  for(const m of [player,bot]){
    m.body.position.y=.032*Math.sin(clock*3);
    m.staff.rotation.x=(m===player?close:defending)?-.48:0;
  }
  warning.material.opacity=.6+.32*Math.sin(clock*32);
  $('life').textContent=hp+' / 24';$('hp').value=hp;
  $('elife').textContent=enemyHP+' / 24';$('ehp').value=enemyHP;
  const label={
    select:'공격할 카드를 고르세요'+(started?'　'+Math.ceil(remaining):''),
    place:selected===2?'여울매듭 · 설치 위치 선택':spells[selected]?.name+'　·　클릭으로 시전 시작',
    prepare:'시전 준비',aim:'조준　'+Math.max(0,3-elapsed).toFixed(1),
    defend:'회피 준비　·　'+spells[selected]?.name,incoming:'피하세요!'
  };
  $('hint').textContent=clock<until?notice:label[phase]||'';
  $('float').style.opacity=burst<.5?1:0;
  if(!$('pointer').hidden){
    const [x,y]=project(aim,selected===2?0:1,-12);
    Object.assign($('pointer').style,{left:x+'px',top:y+'px',color:selected===2&&Math.abs(aim-ex.x)<1?'#ff7244':'white'});
  }
  renderer.render(scene,camera);
}
camera.position.set(1.25,2.72,5.6);
reset();
let last=performance.now();
function frame(now){
  let dt=Math.min(.1,(now-last)/1000);
  last=now;
  if(!menu.open){
    const total=dt;
    while(dt>0){
      const step=Math.min(dt,1/120);
      update(step);dt-=step;
    }
    paint(total);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
