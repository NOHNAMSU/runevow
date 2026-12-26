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
  await snap(p,'start'+i);
  await hit(p,'forge');await snap(p,'work'+i);
  assert(await p.evaluate(()=>forge.scrollWidth<=forge.clientWidth+1));
  await p.selectOption('#library',i?'5':'2');
  await p.fill('#deckName',i?'마녀':'화염');
  await hit(p,'adjust:0+');await hit(p,'adjust:3−');
  await hit(p,'useDeck');await p.reload();
  assert.equal(await p.evaluate(()=>library.slots[0].counts[0]),i?3:4)
 }
 await hit(a,'prepare');await hit(a,'depart');
 assert.deepEqual(await a.evaluate(()=>g.build),[4,3,3,2,3,3]);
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
 const invite=await a.inputValue('#invite');
 await b.goto(url+new URL(invite).hash);await b.waitForSelector('#invite');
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
 await b.reload();await b.waitForFunction(()=>g.online&&g.turn===2);
 await a.evaluate(()=>leaveRoom());
 assert.equal(errors.length,0);
 console.log('Desktop/mobile, custom decks, 83 spells, 8 signatures, online turn and reconnect passed')
 }finally{server?.close();await browser.close()}
})()
