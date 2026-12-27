'use strict';
const $=id=>document.getElementById(id);
const fx=$('vfx'),ctx=fx.getContext('2d');
let muted=false,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches,audioCtx;
function sound(kind){
 if(muted||!window.AudioContext)return;
 try{
  audioCtx??=new AudioContext();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const c=audioCtx,t=c.currentTime;
  const [hz,end,duration,vol]=({tap:[620,320,.1,.045],lock:[450,120,.3,.08],cast:[95,510,.6,.05],blast:[130,24,.64,.16],win:[980,420,.65,.06],
   join:[240,720,.24,.055],defeat:[155,36,.72,.08],leaf:[480,1240,.36,.035],tide:[310,75,.62,.07],sun:[1520,460,.38,.04],rock:[155,58,.17,.12],soul:[385,86,.52,.05],ember:[85,395,.24,.06],seal:[950,240,.27,.08]})[kind];
  const o=c.createOscillator(),gain=c.createGain();
  o.type=kind==='cast'?'triangle':'sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(gain).connect(c.destination);o.start();o.stop(t+duration);
  if(['blast','cast','tide','ember','rock'].includes(kind)){
   const buffer=c.createBuffer(1,Math.floor(c.sampleRate*duration),c.sampleRate);
   const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   const source=c.createBufferSource(),filter=c.createBiquadFilter();
   source.buffer=buffer;filter.frequency.setValueAtTime(kind==='blast'?3200:300,t);
   filter.frequency.exponentialRampToValueAtTime(kind==='blast'?100:4000,t+duration);
   source.connect(filter).connect(gain);source.start();
  }
 }catch{muted=true}
}
let w,h,u,anim=null,last=0;
const tau=Math.PI*2;
function resize(){
 w=fx.clientWidth;h=fx.clientHeight;u=parseFloat(getComputedStyle(document.documentElement).fontSize);
 const d=Math.min(2,devicePixelRatio||1);
 fx.width=w*d;fx.height=h*d;ctx.setTransform(d,0,0,d,0,0)
}
resize();addEventListener('resize',resize);
function glow(x,y,r,color,opacity){
 const grad=ctx.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,'#ffffff');grad.addColorStop(.15,color);grad.addColorStop(1,color+'00');
 ctx.globalAlpha=opacity;ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1
}
function ring(x,y,r,color,alpha){
 ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=.12*u;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke();ctx.globalAlpha=1
}
function center(el){const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width/2]}
function label(str,x,y,color,size=1.5){
 ctx.save();ctx.textAlign='center';ctx.font='bold '+u*size+'px Malgun Gothic, sans-serif';
 ctx.lineWidth=u*.25;ctx.strokeStyle='#071016';ctx.strokeText(str,x,y);
 ctx.fillStyle=color;ctx.fillText(str,x,y);ctx.restore()
}
function burst(x,y,t,color){
 if(t<0||t>=1)return;
 glow(x,y,u*(4+6*t),color,1-t);ring(x,y,u*(2+t*10),color,1-t);
 for(let i=0;i<46;i++){
  const a=i*2.4,d=u*(2+(i*7%13))*Math.sqrt(t);
  glow(x+d*Math.cos(a),y+d*Math.sin(a)+u*5*t*t,u*.32,color,1-t)
 }
}
// A fractured core travels at the front of the particle trail.
function meteor(x,y,t,side){
 const p=Math.min(1,t/.52);
 const cx=x+side*u*12*(1-p),cy=-h*.14+(y+h*.14)*p;
 ctx.save();ctx.translate(cx,cy);ctx.rotate(t*5);ctx.scale(u,u);
 ctx.globalCompositeOperation='source-over';
 ctx.strokeStyle='#ffc56d';ctx.lineWidth=.09;
 ctx.shadowColor='#ff520d';ctx.shadowBlur=u;
 const lava=ctx.createRadialGradient(.4,.45,.1,0,0,1.7);
 lava.addColorStop(0,'#241112');lava.addColorStop(.7,'#76200e');lava.addColorStop(1,'#ffae28');
 ctx.fillStyle=lava;ctx.beginPath();
 for(let i=0;i<12;i++){
  const a=tau*i/12,d=1.3+.35*Math.cos(i*17);
  ctx.lineTo(d*Math.sin(a),d*Math.cos(a))
 }
 ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='#ff8b30';
 for(let i=0;i<5;i++){
  ctx.rotate(tau/5);ctx.beginPath();ctx.moveTo(0,1.32);ctx.lineTo(.24,.95);
  ctx.lineTo(-.1,.64);ctx.lineTo(.18,.18);ctx.stroke();
 }
 ctx.restore()
}
function gaze(x,y,t,side){
 ctx.save();ctx.strokeStyle='#ff331a';ctx.shadowBlur=u;ctx.shadowColor='#ff0000';
 ctx.beginPath();ctx.moveTo(x+side*u*3,0);ctx.lineTo(x,y);
 ctx.lineWidth=u*(.8+.2*Math.sin(60*t));ctx.stroke();
 ctx.lineWidth=u*.22;ctx.strokeStyle='#fff3b8';ctx.stroke();
 glow(x,y,4*u,'#ff3311',.85);ctx.restore()
}
function signatureRing(s,x,y,rad,t){
 if(!s.signature||quiet||t>.55)return;
 const hero=kits.findIndex(k=>k.spell===s.signature);
 const hue=['#ddffff','#ff6521','#93ff54','#ff3c29','#58b9ff','#bb62ff','#7effc0','#ffb628'][hero];
 const radius=rad*(1+.32*Math.sin(t*5.7));
 ctx.save();
 ring(x,y,radius,hue,.9);
 ring(x,y,radius+u*.35,hue,.6);
 ctx.translate(x,y);ctx.rotate(t*(hero%2?1:-1)*2);
 const count=hero+5;
 ctx.strokeStyle=hue;ctx.lineWidth=u*.1;
 for(let n=0;n<count;n++){
  ctx.rotate(tau/count);
  ctx.beginPath();ctx.moveTo(-u*.4,radius);
  ctx.lineTo(0,radius+u*1.3);ctx.lineTo(u*.4,radius);ctx.stroke();
  glow(0,radius,u*.65,hue,.8)
 }
 ctx.restore()
}
function displayMagic(r,t){
 const a=center($('left').querySelector('.portrait')),b=center($('right').querySelector('.portrait'));
 ctx.globalCompositeOperation='lighter';
 for(const [src,dst,s,dmg,side] of [[a,b,r.a,r.left,-1],[b,a,r.b,r.right,1]]){
  const [x,y,rad]=src;
  if(!quiet)spellScene(s,dmg,src,dst,t,side);
  signatureRing(s,x,y,rad,t);
  const color=s.key.includes('5')?'#ffce44':s.key.includes('4')?'#34ffee':s.key.includes('3')?'#8eff3e':s.pierce?'#bc59ff':s.hit?'#ff631f':'#43cbff';
  if(s.guard&&t<.8){
   for(let j=0;j<3;j++)ring(x,y,rad*(1.05+j*.06), '#65cfff',.55+.3*Math.sin(t*16+j));
   for(let i=0;i<16;i++)glow(x+rad*1.1*Math.cos(i*.393+t),y+rad*1.1*Math.sin(i*.393+t),u*.75,'#339aff',.72)
  }
  if(s.fall&&t<.65){
   const my=dst[1]-rad*1.25,mx=dst[0];
   ring(mx,my,u*(1+Math.sin(t*5)*2),'#ff9c50',.75);glow(mx,my,3*u,'#ff4e16',.75)
  }
  if(!quiet&&t<.53){
   for(let j=0;j<28;j++){
    const p=t/.52-j*.011;
    if(p<0||p>1)continue;
    const angle=p*Math.PI,tx=x+(dst[0]-x)*p,ty=y+Math.sin(angle)*u*side*4;
    if(s.hit||s.pierce){
     const sway=s.pierce?Math.sin(angle*6)*u*.75:0;
     glow(tx,ty+sway+Math.sin(j*5+t*80)*u*j*.014,u*(s.hit?2.2:1.3)*(1-j/30),color,(1-j/29)*.8);
     if(s.pierce)glow(tx,ty-sway,u*.55,'#b07cff',.7-j*.02)
    }
    if(dmg.meteor&&dmg.source==='012'){
     glow(x+side*u*12*(1-p),-h*.14+(y+h*.14)*p,u*3*(1-j/30),'#ff6516',.9-j*.03)
    }
   }
   if(dmg.meteor&&dmg.source==='012')meteor(x,y,t,side);
   else if(dmg.meteor){
    for(let i=0;i<36;i++){
     const angle=i*.175+t*7;
     const d=rad*(1.5-t*2.7);
     glow(x+d*Math.cos(angle),y+d*Math.sin(angle),u*(.7+i%6*.18),'#22dbef',.64);
    }
   }
   if(dmg.extra&&t>.25)gaze(x,y,t,side);
  }
  if(!quiet&&s.heal&&t>.5){
   for(let i=0;i<14;i++){
    const v=((t-.5)*2+i/14)%1;
    glow(x+rad*.8*Math.sin(i*8),y+rad*(1-v*2),u*.55,'#44ffac',Math.sin(v*Math.PI))
   }
  }
  if(!quiet&&t>.5)burst(x,y,(t-.5)*2,dmg.amount?'#ff7339':'#66d7ff');
  ctx.globalCompositeOperation='source-over';
  if(t<.51){
   label(s.signature||s.name,x,y+rad*.6,'#fff3ce');
   if(s.passive)label(s.passive,x,y-rad*.5,'#89f4df',1);
   if(s.signature)label(s.name,x,y+rad+u*1.3,'#fff5c3',1)
  }
  else{
   label((dmg.grazed?'빗맞음 ':'')+(dmg.amount?'−'+dmg.amount:'방어'),x,y-u*(t-.5)*4,dmg.amount?'#ffae85':'#a1e7ff',2);
   if(dmg.blocked||dmg.heal)label([dmg.blocked?'흡수 '+dmg.blocked:'',dmg.heal?'회복 +'+dmg.heal:''].join(' '),x,y+u*2,'#a7ffeb',1)
  }
  ctx.globalCompositeOperation='lighter'
 }
 ctx.globalCompositeOperation='source-over'
}
let pulse;
function runePulse(i,rune){
 const card=$('hand').children[i];
 if(!card)return;
 pulse={start:performance.now(),rune,src:center(card)}
}
const sparks=Array.from({length:60},()=>[Math.random(),Math.random(),Math.random()]);
function frame(now){
 requestAnimationFrame(frame);
 if(!anim&&(!$('home').hidden||$('modal').open))return;
 if(!anim&&now-last<(quiet?500:32))return;
 last=now;ctx.clearRect(0,0,w,h);
 if(!quiet){
  ctx.globalCompositeOperation='lighter';
  for(const [x,y,z] of sparks){
   const f=(y+now*(.000035+.00004*z))%1;
   glow(w*x+u*Math.sin(f*9+z*7)*2,h*(.94-f*.76),u*(.08+z*.16),z>.4?'#ffaa32':'#65ffef',.85*Math.sin(f*Math.PI))
  }
  ctx.globalCompositeOperation='source-over'
 }
 if(!anim&&pulse&&!quiet){
  const t=(now-pulse.start)/420;
  if(t>=1)pulse=null;
  else{
   const [x,y,r]=pulse.src;
   const color=pigment[pulse.rune];
   const shape=scores[pulse.rune].split(' ')[1];
   for(let j=-1;j<=1;j++){
    const X=x+j*r*t,Y=y-r*(.5+t*1.6)+r*Math.abs(j)*.4;
    paintSymbol(shape,X,Y,r*(.4-.22*Math.abs(j)),color,j*t,1-t,-1)
   }
  }
 }
 if(!anim)return;
 const t=(now-anim.start)/(quiet?160:1350);
 if(t>=.5&&!anim.impact){anim.impact=true;revealFields(anim.r);sound('blast')}
 if(t<1)displayMagic(anim.r,t);
 else{const done=anim.done;anim=null;done()}
}
requestAnimationFrame(frame);
function animateCast(r,done){
 sound('cast');
 if(r.left.source?.includes('4')||r.right.source?.includes('4'))sound('tide');
 anim={r,start:performance.now(),done}
}
