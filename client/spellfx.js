'use strict';
// Each score specifies the motion and the silhouette of each animated layer.
// A final layer after "/" belongs to the delayed impact, never the initial hit.
const scores={
 '0':'arc flame','1':'rise wall','2':'stab claw','3':'spring drop','4':'surf wave','5':'bolt lance',
 '00':'bolt flame lance','01':'rise wall flame','02':'arc flame skull','03':'return wing leaf',
 '04':'nova mist/drop','05':'bolt sun lance','11':'rise tower gate tower','12':'stab grave thorn',
 '13':'grow wall leaf','14':'surf rock wave','15':'split gem ray','22':'return flower skull',
 '23':'orbit moon leaf','24':'sink claw wave/drop','25':'eclipse sun moon','33':'pulse leaf leaf',
 '34':'spring drop shield','35':'split sun leaf','44':'surf wave wave/wave','45':'bolt ray mist/moon',
 '55':'split lance lance',
 '000':'nova sun flame sun','001':'roll rock flame','002':'rise flame skull mist','003':'return flame flame flame',
 '004':'rain ember mist/ember','005':'bolt lance flame ray','011':'rise tower flame tower',
 '012':'rift crack rock/rock','013':'pulse rock heart leaf','014':'rise wave rock flame/rock',
 '015':'split tower ray flame','022':'return skull flame leaf','023':'grow skull flower',
 '024':'surf ship flame/ship','025':'eclipse sun skull','033':'spring wing egg wing',
 '034':'spring drop flame/mist','035':'split leaf flame ray','044':'nova drop wave/drop',
 '045':'eclipse ray flame/sun','055':'split sun ray sun','113':'grow rock root rock',
 '114':'surf tower wave/drop','115':'rise gem tower ray','122':'stab shield skull lance',
 '123':'grow grave thorn leaf','124':'sink gate wave/gate','125':'eclipse gem crack',
 '133':'grow root gate root','134':'pulse leaf wave/drop','135':'split root thorn ray',
 '144':'surf wall wave wall/wave','145':'bolt tower ray/wave','155':'split gem ray gem',
 '111':'rise peak peak peak','112':'rise grave gate skull','222':'eclipse skull skull skull',
 '223':'return scythe drop','224':'surf skull wave/skull','225':'stab moon ray blade',
 '233':'return wing leaf wing','234':'surf ship mist/wave','235':'return moon sun',
 '244':'sink claw drop/wave','245':'bolt ship skull/ember','255':'eclipse sun blade',
 '333':'grow tree tree tree','334':'spring leaf wave/drop','335':'split flower ray leaf',
 '344':'grow leaf wave/thorn','345':'rise gate ray leaf/wave','355':'rain flower thorn leaf',
 '444':'orbit wave wave wave/wave','445':'bolt drop lance/gem','455':'surf ray wave ray/wave',
 '555':'bolt ray lance ray'
};
const specials=['stab shield blade','nova flower flame flower','split arrow wing arrow',
 'pulse shield blade shield','rise peak leaf peak','return raven skull raven',
 'sink crown ember ember','eclipse eye ray'];
const pigment=['#ff6928','#89cdff','#bd76ff','#85ff66','#25f6ef','#ffd251'];
const heroColors=['#c5faff','#ff4f28','#9aff53','#ff4926','#82ccff','#df95ff','#79ffc4','#ffc040'];
const glyphs={
 flame:'M0 10Q-12 6 -6 -5L-4 0Q1 -4 -1 -11Q10 -4 6 6ZM0 9Q-3 5 1 1L3 7Z',
 wall:'M-10 9V-5L-3 -9H8L10 9ZM-10 1H10M-2 -9V1M4 1V9',
 claw:'M-6 10L-10 -3L-5 0L-6 -8L-2 -3L0 -11L2 -3L6 -8L5 0L10 -3L6 10Z',
 drop:'M0 -11Q-14 7 0 10Q14 7 0 -11ZM-4 3Q-4 6 0 7',
 wave:'M-11 7Q-4 -13 8 -5Q-2 -3 10 6Q5 11 -11 7ZM-8 4Q-2 0 1 5',
 lance:'M-11 0L3 -2L1 -5L12 0L1 5L3 2ZM-6 -3V3',
 skull:'M-4 10V5Q-14 1 -7 -8Q0 -13 7 -8Q14 1 4 5V10ZM-6 -3L-2 -1L-5 1ZM6 -3L2 -1L5 1ZM0 6V10',
 wing:'M-10 -10Q0 0 10 -4L6 2L0 1L5 5L-2 4L0 9Q-9 6 -10 -10Z',
 leaf:'M-8 9Q-13 -8 9 -10Q11 10 -8 9L5 -5M-2 2L-3 -4',
 mist:'M-10 0Q-11 -7 -5 -5Q0 -14 5 -5Q13 -4 9 1ZM-6 5H7M-3 9H4',
 sun:'M0 -11L3 -4L8 -8L5 -2L11 0L4 3L8 8L2 5L0 11L-2 5L-8 8L-4 3L-11 0L-5 -2L-8 -8L-3 -4Z',
 tower:'M-7 10L-5 -3L-8 -5V-10H-4V-6H0V-10H4V-6H8V-3H5L7 10ZM0 0V5',
 gate:'M-10 10V-2Q0 -17 10 -2V10H5V-1Q0 -8 -5 -1V10Z',
 grave:'M-8 9V-4Q0 -15 8 -4V9ZM0 -5V6M-4 -1H4',
 thorn:'M-10 6L-6 -1L0 0L-1 -7L4 -4L11 -9L6 2L-2 7Z',
 rock:'M-10 -3L-3 -10L7 -7L11 1L5 9L-6 8ZM-10 -3L0 0L7 -7M0 0L5 9',
 gem:'M0 -11L8 -3L0 11L-8 -3ZM0 -11V11M-8 -3H8',
 ray:'M-13 0L-2 -1L0 -7L2 -1L13 0L2 1L0 7L-2 1Z',
 flower:'M0 10Q-14 8 -10 -4L-5 -1Q-6 -7 0 -11Q6 -7 5 -1L10 -4Q14 8 0 10L0 -6M0 10L-5 -1M0 10L5 -1',
 moon:'M6 -9Q-5 -1 6 9Q-6 11 -9 0Q-6 -11 6 -9Z',
 shield:'M0 11Q-10 5 -9 -7L0 -10L9 -7Q10 5 0 11ZM0 -10V8M-6 -2H6',
 ember:'M-3 11L-1 1L-7 3L5 -11L2 -2L8 -4Z',
 crack:'M-11 -9L-2 -4L2 -11L1 -2L11 -6L3 1L9 8L0 4L-6 11L-3 1L-11 2L-5 -1Z',
 heart:'M0 9Q-17 -4 -6 -8Q-2 -9 0 -5Q2 -9 6 -8Q17 -4 0 9Z',
 ship:'M-11 3L11 2L6 9H-6ZM0 3V-11L9 -1H0L-7 -1L0 -8',
 egg:'M0 -10C-7 -10 -13 10 0 10C13 10 7 -10 0 -10ZM-6 -1L1 3L0 -2L6 1',
 root:'M-3 -10L-4 1L-10 9L-2 5L0 10L3 4L10 8L4 0L3 -10Z',
 peak:'M-11 9L0 -11L11 9ZM-5 -2L0 1L4 -3',
 scythe:'M-5 11L3 -9M-8 -7Q9 -15 10 6Q5 -6 -8 -7Z',
 blade:'M-11 0L6 -3L12 0L6 3ZM-6 -6V6',
 tree:'M0 -11L7 -2H4L10 5H2V10H-2V5H-10L-4 -2H-7Z',
 arrow:'M-12 0H12L5 -4V4L12 0M-6 0L-10 -4M-6 0L-10 4',
 raven:'M-11 -8L0 -2L5 -6L11 -4L6 -2L4 3L-8 9L-2 3Z',
 crown:'M-9 7L-11 -7L-5 0L0 -10L5 0L11 -7L9 7ZM-9 4H9',
 eye:'M-12 0Q0 -13 12 0Q0 13 -12 0ZM0 -6Q-5 0 0 6Q5 0 0 -6'
};
const symbols=Object.fromEntries(Object.entries(glyphs).map(([k,v])=>[k,new Path2D(v)]));
function paintSymbol(shape,x,y,size,color,angle,alpha,side,ctxOverride){
 const brush=ctxOverride||ctx;
 brush.save();brush.translate(x,y);brush.rotate(angle);brush.scale(-side*size/11,size/11);
 brush.globalCompositeOperation='source-over';brush.globalAlpha=alpha;
 brush.shadowBlur=size*.55;brush.shadowColor=color;brush.fillStyle=color+'77';
 brush.strokeStyle=color;brush.lineWidth=1.8;brush.lineJoin='round';
 brush.fill(symbols[shape]);brush.stroke(symbols[shape]);
 brush.shadowBlur=0;brush.strokeStyle='#ffffdf';brush.lineWidth=.5;brush.stroke(symbols[shape]);brush.restore()
}
function playScore(score,src,dst,t,side,colors,aura=false,brush){
 const [motion,...shapes]=score.split(' ');
 const [x,y,r]=src,[dx,dy]=dst;
 const p=Math.min(1,t*2),f=Math.sin(Math.PI*p),fade=Math.min(1,t*10,(1-t)*4);
 const size=r*(aura?.64:.4),sweep=side*r;
 for(const [i,shape] of shapes.entries()){
  const offset=i-(shapes.length-1)/2,angle=t*tau+tau*i/shapes.length;
  const col=colors[i%colors.length],base=y+(aura?.55:-.55)*r;
  let X=x+(dx-x)*p,Y=base+(dy-y)*p+sweep*f+offset*r*.54,A=0;
  switch(motion){
   case 'arc':Y+=sweep*f*.9;A=t*3;break;
   case 'bolt':Y=base+offset*r*(1-p);X+=offset*sweep*.8;break;
   case 'stab':X=dx+sweep*(1-p)*1.8;Y=dy+offset*r*.72;break;
   case 'split':Y+=offset*r*f;A=offset*(p-.5);break;
   case 'roll':A=-side*t*10;Y+=r*Math.abs(Math.sin(3*Math.PI*p));break;
   case 'grow':case 'rise':case 'spring':
    X=x+offset*r*.85;Y=base+r*(1-p)*(motion==='spring'?3:1.6);
    if(motion==='grow')A=offset*(1-p);break;
   case 'surf':Y+=Math.sin(p*tau*2+i)*r*.45;A=.4*Math.cos(p*tau*2);break;
   case 'return':X=x+(dx-x)*Math.sin(t*Math.PI);Y=base+sweep*Math.sin(t*tau)+offset*r*.64;break;
   case 'sink':case 'rain':X=dx+offset*r*.76;Y=dy-r*(motion==='rain'?4:2)*(1-p);break;
   case 'rift':X=dx+offset*r*(2-p);Y=dy-r*1.25;A=t*2;break;
   case 'eclipse':case 'nova':case 'orbit':case 'pulse':{
    const self=motion==='orbit'||motion==='pulse';
    const radius=motion==='nova'?r*(.3+t*2):motion==='eclipse'?r*(1.6-p):r*(.9+.3*f);
    X=(self?x:dx)+radius*Math.cos(angle);Y=(self?y:dy)+radius*Math.sin(angle);
    if(motion==='nova')A=angle;break
   }
  }
  paintSymbol(shape,X,Y,size*(.55+.45*p+.2*f),col,A,fade,side,brush);
 }
}
function spellScene(s,dmg,src,dst,t,side){
 const [x,y,r]=src;
 const colors=[...s.key].map(i=>pigment[i]);
 playScore(scores[s.key].split('/')[0],src,dst,t,side,colors);
 if(s.signature){
  const hero=kits.findIndex(k=>k.spell===s.signature);
  playScore(specials[hero],src,dst,t,side,[heroColors[hero]],true)
 }
 if(dmg.meteor&&t<.55&&dmg.source!=='012'){
  const shape=scores[dmg.source]?.split('/')[1]||'ember';
  for(let i=-1;i<=1;i++)paintSymbol(shape,x+i*r*.7,y-r*(1-t*2)*3,r*.45,pigment[dmg.source?.at(-1)]||'#ae8aff',t*4,1,side)
 }
}
