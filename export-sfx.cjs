'use strict';
const fs = require('node:fs');
const { chromium } = require('playwright');

function wav(samples, rate) {
  const size = samples.length * 2;
  const out = Buffer.alloc(44 + size);
  out.write('RIFF');
  out.writeUInt32LE(36 + size, 4);
  out.write('WAVEfmt ', 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36);
  out.writeUInt32LE(size, 40);
  samples.forEach((value, i) => {
    out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, value)) * 32767), 44 + 2 * i);
  });
  return out;
}

async function render() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    const page = await browser.newPage();
    await page.setContent('<canvas id="vfx"></canvas>');
    const source = fs.readFileSync('client/effects.js', 'utf8');
    const audio = source.slice(0, source.indexOf('let w,h,u'));
    await page.addScriptTag({ content: audio });
    const names = [...audio.matchAll(/(\w+):\[\d/g)].map(match => match[1]);
    if (!names.length) throw new Error('No sound definitions found');
    fs.mkdirSync('sounds', { recursive: true });
    const rate = 48000;
    for (const name of names) {
      const samples = await page.evaluate(async ({ name, rate }) => {
        audioCtx = new OfflineAudioContext(1, rate, rate);
        sound(name);
        const buffer = await audioCtx.startRendering();
        const data = buffer.getChannelData(0);
        const end = data.findLastIndex(v => Math.abs(v) > 0.00001);
        if (end < 1 || end === rate - 1) throw new Error('Empty or truncated sound ' + name);
        return Array.from(data.slice(0, end + 2));
      }, { name, rate });
      fs.writeFileSync('sounds/' + name + '.wav', wav(samples, rate));
      console.log(name, samples.length);
    }
  } finally {
    await browser.close();
  }
}
render().catch(error => { console.error(error); process.exitCode = 1; });
