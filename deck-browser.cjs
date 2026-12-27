const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL});
 let server;
 try{
 const errors=[];
 let url=process.argv[2];
 if(!url){
  process.env.RUNE_PORT='0';
  ({server}=await import('./local-smoke.mjs'));
  if(!server.listening)await require('events').once(server,'listening');
  url='http://127.0.0.1:'+server.address().port+'/';
 }
 const page=async(width,height)=>{
  const p=await browser.newPage({viewport:{width,height}});
  p.on('pageerror',e=>{errors.push(e);console.error(e.message)});
  p.setDefaultTimeout(6500);
  await p.goto(url,{timeout:8000});
  return p
 };
 const a=await page(1366,768),b=await page(390,844);
 const hit=(p,c)=>p.locator('[data-click="'+c+'"]:visible').last().click();
 const snap=async(p,file)=>{if(process.env.QA_SHOTS)await p.screenshot({path:'../'+file+'.jpg'})};
 for(const [i,p] of [a,b].entries()){
  await hit(p,'forge');
  assert(await p.evaluate(()=>forge.scrollWidth<=forge.clientWidth+1));
  await p.selectOption('#library',i?'5':'2');
  await p.fill('#deckName',i?'마녀':'화염');
  await hit(p,'adjust:0+');await hit(p,'adjust:3−');
  await hit(p,'useDeck');await p.reload();
  assert.equal(await p.evaluate(()=>library.slots[0].counts[0]),i?3:4)
 }
 await hit(a,'prepare');await hit(a,'depart');
 assert.deepEqual(await a.evaluate(()=>g.build),[4,3,3,2,3,3]);
 // Force a symmetric delayed turn in isolated test pages, then restore the save.
 for(const [i,p] of [a,b].entries()){
  if(i){await hit(p,'prepare');await hit(p,'depart')}
  await p.evaluate(()=>{
   g.foe.id=0;g.foe.hp=30;
   g.me.fall=9;g.me.source='024';g.me.shield=2;g.foe.fall=15;g.foe.source='012';
   quiet=true;render()
  });
  await hit(p,'card:0');await hit(p,'go');
  await hit(p,'move:3');await hit(p,'aim:0');
  await snap(p,'tactics'+i);
  assert.deepEqual(await p.evaluate(()=>[g.tactic.move,g.tactic.aim,runeLimit(g)]),[3,0,2]);
  await p.reload();await p.waitForSelector('.cells');
  await hit(p,'go');await p.waitForFunction(()=>!anim);
  assert.deepEqual(await p.evaluate(()=>[g.me.pos,g.log[0].right.target]),[3,0]);
  if(i){await hit(p,'settings');await hit(p,'home')}
 }
 const result=await a.evaluate(()=>{
  const keys=Object.keys(spells);
  for(const key of keys){
   const [name,hit,guard,pierce,heal,fall]=spells[key];
   const s={name,key,hit,guard,pierce,heal,fall};
   const dmg={source:key,meteor:fall};
   if(!scores[key]||scores[key].split(/[ /]/).slice(1).some(shape=>!symbols[shape]))throw Error(key);
   for(const t of [.2,.47,.68])displayMagic({a:s,b:s,left:dmg,right:dmg},t)
  }
  kits.forEach((k,i)=>{
   const s={key:'012',signature:k.spell};
   if(specials[i].split(' ').slice(1).some(shape=>!symbols[shape]))throw Error(k.spell);
   displayMagic({a:s,b:s,left:{},right:{}},.4)
  });
  return [keys.length,new Set(Object.values(scores)).size,new Set(specials).size,odds(balanced,'012'),odds(presets[1].counts,'012')]
 });
 assert.deepEqual(result,[83,83,8,'21.1','36.3']);
 await hit(a,'settings');await hit(a,'home');await hit(a,'online');await hit(a,'host');
 await a.waitForSelector('#invite');
 const idle=await a.evaluate(async()=>request(room,{op:'poll',version:room.version}));
 assert.deepEqual(idle,{unchanged:true});
 const invite=await a.inputValue('#invite');
 await b.goto(url+new URL(invite).hash);await b.waitForSelector('#invite');
 await hit(a,'face:7');
 await a.waitForSelector('[data-click="face:7"][aria-pressed="true"]');
 await hit(a,'ready');await a.waitForSelector('[data-click=unready]');
 await hit(b,'ready');
 for(const [i,p] of [a,b].entries()){
  await p.waitForFunction(()=>g.online);
  assert.deepEqual(await p.evaluate(()=>runes.map((_,n)=>[...g.me.hand,...g.me.deck].filter(x=>x===n).length)),i?[3,2,5,3,2,3]:[4,3,3,2,3,3]);
  await hit(p,'card:0');await hit(p,'go')
 }
 for(const p of [a,b]){
  await p.waitForFunction(()=>g.step==='cast');
  await hit(p,'invoke');await hit(p,'go')
 }
 await a.waitForFunction(()=>g.turn===2);
 assert(await a.evaluate(()=>grade(g.log[0].a.key)>=1));
 await b.reload();await b.waitForFunction(()=>g.online&&g.turn===2);
 for(const p of [a,b]){await hit(p,'card:0');await hit(p,'go')}
 await a.waitForFunction(()=>g.step==='cast');
 await b.waitForFunction(()=>g.step==='cast');
 await hit(b,'move:3');await hit(a,'aim:3');
 await hit(a,'go');await hit(b,'go');
 await a.waitForFunction(()=>g.turn===3);
 assert.deepEqual(await a.evaluate(()=>[g.foe.pos,g.log[0].right.target,g.log[0].right.grazed]),[3,3,false]);
 await a.evaluate(()=>leaveRoom());
 assert.equal(errors.length,0);
 console.log('Desktop/mobile, custom decks, 83 spells, 8 signatures, online turns, targeting, movement and reconnect passed')
 }finally{server?.close();await browser.close()}
})()
