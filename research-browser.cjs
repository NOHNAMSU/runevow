const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL});
 let server;
 try{
  let url=process.argv[2];
  if(!url){
   process.env.RUNE_PORT='0';
   ({server}=await import('./local-smoke.mjs'));
   if(!server.listening)await require('events').once(server,'listening');
   url='http://127.0.0.1:'+server.address().port+'/';
  }
  for(const [width,height] of [[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height}});
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   page.setDefaultTimeout(5000);
   await page.goto(url,{timeout:20000});
   const click=k=>page.locator('[data-click="'+k+'"]:visible').last().click();
   const shot=async name=>{
    if(process.env.QA_SHOTS)await page.screenshot({path:'../'+name+width+'.jpg'})
   };
   await click('lab');
   await shot('study');
   for(const i of [0,1,2]){
    await click('mix:'+i);
    await click('experiment');
   }
   await page.waitForFunction(()=>notes['012']);
   await shot('meteor');
   await click('trial:4');
   assert.equal(await page.textContent('.targetDemo b'),'빗맞음 7');
   await click('trial:0');
   assert.equal(await page.textContent('.targetDemo b'),'직격 15');
   await click('endTrial');
   await click('book');
   await shot('codex');
   assert.equal(await page.locator('#catalog .entry').count(),83);
   await page.fill('#findSpell','메테오');
   assert.equal(await page.locator('#catalog .entry').count(),1);
   await click('setTarget');
   assert.equal(await page.inputValue('#target'),'012');
   await page.selectOption('#library','2');
   await page.fill('#deckName','연구실 실험');
   await click('adjust:0+');await click('adjust:3−');
   await click('lab');await click('drop:2');await click('experiment');await click('setTarget');
   assert.deepEqual(await page.evaluate(()=>[draft.counts,draft.name,draft.target]),[[4,3,3,2,3,3],'연구실 실험','01']);
   await click('useDeck');await page.reload();
   await click('lab');
   assert.deepEqual(await page.evaluate(()=>[Object.keys(notes).length,chosen(library.hero).target]),[3,'01']);
   await click('practice');await page.selectOption('#labFocus','0');
   await page.locator('.ingredients button').first().click();
   assert.equal(await page.locator('.ingredients button:enabled').count(),0);
   await click('experiment');await click('closeStudy');
   await click('prepare');await click('depart');await click('book');
   assert.equal(await page.locator('#catalog .entry').count(),83);
   assert.equal(await page.locator('#research [data-click="setTarget"]').count(),0);
   assert(await page.evaluate(()=>studyDialog.scrollWidth<=studyDialog.clientWidth+1));
   await click('closeStudy');
   await page.evaluate(()=>{
    for(const foe of ['solo1','solo2','solo3']){
     recordCombat({a:{key:'0',hit:5},left:{},right:{blocked:0,meteor:15,source:'012',grazed:false}},foe);
    }
   });
   assert.equal(await page.evaluate(()=>grade('012')),3);
   // Exercise every recipe in an isolated context with motion reduced.
   assert.equal(await page.evaluate(()=>{
    quiet=true;
    homeScreen();openStudy('lab');
    for(const key of spellIds){
     studyAction('clearMix');
     for(const id of key)studyAction('mix',id);
     studyAction('experiment');
     if($('labNote').querySelector('h2').textContent!==spells[key][0])throw Error(key);
    }
    closeStudy();
    return Object.keys(notes).length
   }),83);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width,'research, book, progress, practice, forge round trip passed')
  }
 } finally {server?.close();await browser.close()}
})()
