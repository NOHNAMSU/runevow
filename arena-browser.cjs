'use strict';
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL,
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(__dirname + '/dist/Runevow-3D.html').href);
    await page.locator('.card').nth(2).click();
    await page.mouse.click(640, 320);
    assert.equal(await page.evaluate(()=>phase),'place');
    await page.mouse.click(755,320);
    assert.deepEqual(await page.evaluate(()=>[phase,trap.visible,runes]),['select',true,3]);
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>phase==='aim');
    await page.mouse.click(720,320);
    await page.waitForFunction(()=>phase==='defend');
    await page.keyboard.down('KeyD');
    await page.waitForFunction(()=>px.x===4);
    assert.ok(await page.evaluate(()=>project(4,1,0)[0]<innerWidth-40));
    await page.keyboard.up('KeyD');
    await page.waitForFunction(()=>phase==='select');
    assert.equal(await page.evaluate(()=>round),2);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('dialog').isVisible());
    await page.click('#again');
    // Step deterministic scenarios in one task between animation frames.
    const checks = await page.evaluate(()=>{
      function advance(seconds){
        for(let i=0;i<Math.round(seconds*120);i++) update(1/120);
      }
      choose(2);aim=1.2;confirmTarget();
      choose(0);confirmTarget();advance(1.2);
      const trapHit=enemyHP===22&&!trap.visible;
      advance(3);
      const auto=phase==='outgoing';
      reset();selected=0;aim=0;launch(true);
      held.add('KeyA');advance(.6);held.clear();
      const dodge=hp===24;
      aim=px.x;launch(true);advance(.6);
      const hit=hp===18;
      damage(false,18,'test');
      const lost=menu.open&&phase==='end';
      menu.close();reset();
      damage(true,24,'test');
      return [trapHit,auto,dodge,hit,lost,menu.open&&phase==='end'];
    });
    assert.deepEqual(checks,Array(6).fill(true));
    await page.click('#again');
    assert.deepEqual(await page.evaluate(()=>[round,hp,enemyHP,phase]),[1,24,24,'select']);
    assert.deepEqual(errors,[]);
    console.log('Arena: trap, aim, auto-fire, dodge, hit, pause, results and restart passed');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
