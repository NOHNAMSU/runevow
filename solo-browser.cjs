const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL,headless:true});
 try{
 const p=await b.newPage({viewport:{width:1366,height:768}});
 const errors=[];p.on('pageerror',err=>{console.log(err.message);errors.push(err)});
 p.setDefaultTimeout(5000);
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/client/index.html').href);
 const click=id=>p.locator('[data-click="'+id+'"]').first().click();
 await click("prepare");
 for(const id of [0,2,3,4,5,6,7,1]){
  await click('pickhero:'+id);
  assert(await p.evaluate(i=>document.querySelector('.pilgrim').innerText.includes(kits[i].spell),id));
 }
 if(process.env.QA_SHOTS)await p.screenshot({path:'pilgrimage.jpg'});
 await click('depart');
 await p.evaluate(()=>{
  const pool=[...g.me.hand,...g.me.deck];
  g.me.hand=[0,1,2,3,5].map(n=>pool.splice(pool.indexOf(n),1)[0]);g.me.deck=pool;
  quiet=true;render()
 });
 await click('card:0');await click('go');await click('invoke');await click('card:1');await click('card:2');
 await p.reload();assert(await p.evaluate(()=>g.hero===1&&g.special&&g.plan.length>0));
 await click('go');await p.waitForFunction(()=>!anim);
 assert(await p.evaluate(()=>g.charges===1&&!g.available&&grade('012')>=1));
 for(let n=0;n<8&&await p.evaluate(()=>g.phase==='battle');n++){
  await p.keyboard.press('1');await p.keyboard.press('Enter');await p.keyboard.press('2');await p.keyboard.press('Enter');await p.waitForFunction(()=>!anim)
 }
 await p.waitForSelector('.exclusive');if(process.env.QA_SHOTS)await p.screenshot({path:'reward-new.jpg'});
 const first=await p.evaluate(()=>g.options[3]);await click('alt:'+first);
 const next=await p.evaluate(()=>g.options[3]);assert.notEqual(first,next);
 await click('take:'+next);await click("skipTrade");await click('path:2');await p.reload();
 assert(await p.evaluate(n=>g.hero===1&&g.relics.includes(n)&&g.charges===2&&g.available,next));
 await click('settings');await click('reset');await click('new');await p.waitForSelector('.pilgrim');
 await p.locator('.pilgrim [data-click="online"]').click();await p.waitForSelector('#join');await click('close');await p.waitForSelector("#home");
 assert.equal(errors.length,0);console.log('Selection, signature, reload, exclusive reroll, next encounter, restart, friend lobby return OK')
 }finally{await b.close()}
})()

