// Run with a local preview and Playwright available to Node.
const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, unlinkSync, rmdirSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:43782/';
const langs = Object.keys(require('../locales.js').messages);
const image = 'icons/app-192.png';

async function run(browser) {
  const errors = [];
  const context = await browser.newContext({ locale:'zh-TW', hasTouch:true, isMobile:true });
  const p = await context.newPage();
  p.setDefaultTimeout(4500);
  p.on('pageerror', error => errors.push(error));
  await p.goto(base);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  assert.equal(await p.getAttribute('html','lang'),'zh-TW');
  const sizes = [[320,568],[360,800],[390,844],[768,1024],[800,1280]];
  const issues = new Set();
  for (const [width,height] of [...sizes,...sizes.map(([w,h])=>[h,w]),[1366,768]]) {
    await p.setViewportSize({ width,height });
    const problems = await p.evaluate(codes => {
      const issues = [];
      let rect;
      const select = document.querySelector('select');
      for (const code of codes) {
        select.value = code;
        select.dispatchEvent(new Event('change'));
        const box = JSON.stringify(document.querySelector('#plate').getBoundingClientRect());
        if (rect && rect !== box) issues.push('size');
        rect = box;
        document.querySelector('#help').click();
        for (const s of ['header','.controls','#choose','#lock','dialog','body']) {
          const node = document.querySelector(s);
          if (node.scrollWidth > node.clientWidth + 1 || (s !== 'dialog' && node.scrollHeight > node.clientHeight + 1)) {
            issues.push(code+' '+s+' '+[node.scrollWidth,node.clientWidth,node.scrollHeight,node.clientHeight].join('/'));
          }
        }
        document.querySelector('#close').click();
      }
      return issues;
    }, langs);
    problems.forEach(issue => issues.add(width+' '+issue));
  }
  console.log('198 layouts',Array.from(issues).slice(0,30));
  await p.selectOption('#language','fr');
  await p.reload();
  assert.equal(await p.getAttribute('html','lang'),'fr');
  await p.goto(base+'?lang=ar');
  assert.equal(await p.getAttribute('html','dir'),'rtl');
  await p.goto(base);
  assert.equal(await p.getAttribute('html','lang'),'fr');
  await p.selectOption('#language','auto');
  assert.equal(await p.getAttribute('html','lang'),'zh-TW');
  console.log('language selection and reload OK');
  await p.setViewportSize({width:390,height:844});
  await p.tap('#lock');
  await p.tap('#unlock');
  assert.ok(await p.isVisible('#unlock'));
  await p.keyboard.press('Escape');
  await p.focus('#light');
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.textContent('#percent'),'99%');
  await p.setInputFiles('#file',image);
  await p.waitForSelector('#picture');
  const rect = () => p.locator('#picture').boundingBox();
  const initial = await rect();
  await p.focus('#picture');
  await p.keyboard.press('ArrowRight');
  assert.ok((await rect()).x > initial.x);
  await p.tap('#fit');
  await p.tap('#more');
  assert.ok((await rect()).width > initial.width);
  await p.tap('#rotate');
  assert.ok((await rect()).width > initial.width);
  await p.tap('#fit');
  assert.ok(Math.abs((await rect()).width - initial.width) < .1);
  await p.setInputFiles('#file',{ name:'bad.png', mimeType:'image/png', buffer:Buffer.from('invalid') });
  await p.waitForSelector('#notice');
  assert.ok(await p.isVisible('#picture'));
  const cdp = await context.newCDPSession(p);
  const touch = (type,...points) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints:points.map(([x,y],id)=>({x,y,id}))});
  const drag = async () => {
    await touch('touchStart',[130,350]);
    await touch('touchMove',[150,380]);
    await touch('touchEnd');
  };
  await drag();
  assert.ok((await rect()).y > initial.y);
  await touch('touchStart',[150,350],[240,350]);
  await touch('touchMove',[90,350],[300,350]);
  await touch('touchEnd');
  const before = await rect();
  assert.ok(before.width > 2 * initial.width);
  await p.tap('#lock');
  assert.equal(await p.evaluate(() => innerWidth),390);
  await drag();
  assert.deepEqual(await rect(),before);
  assert.ok(await p.isHidden('#edit'));
  const key = await p.locator('#unlock').boundingBox();
  await touch('touchStart',[key.x+key.width/2,key.y+key.height/2]);
  await p.waitForTimeout(1100);
  await touch('touchEnd');
  assert.ok(await p.isHidden('#unlock'));
  assert.deepEqual(await rect(),before);
  console.log('touch, lock and image position OK');
  await p.tap('#fit');
  const fitted = await rect();
  for (const key of Object.keys(initial)) assert.ok(Math.abs(fitted[key] - initial[key]) < .001);
  const temp = mkdtempSync(join(tmpdir(),'lightbox-'));
  const file = join(temp,'lightbox.html');
  for (const action of ['Control+s','Meta+s','link']) {
    if (action === 'link') await p.tap('#help');
    const [download] = await Promise.all([p.waitForEvent('download'),
      action === 'link' ? p.click('#offline') : p.keyboard.press(action)]);
    assert.equal(download.suggestedFilename(),'lightbox.html');
    await download.saveAs(file);
    assert.deepEqual(readFileSync(file),readFileSync('offline.html'));
  }
  console.log('3 downloads identical');
  await p.click('#close');
  await p.tap('#remove');
  assert.ok(await p.isHidden('#picture'));
  await p.click('.notice-action');
  assert.ok(await p.isVisible('#picture'));
  await p.tap('#remove');
  assert.ok(await p.isHidden('#picture'));
  await context.setOffline(true);
  await p.reload();
  assert.ok(await p.isVisible('#lock'));
  await p.tap('#lock');
  assert.ok(await p.isVisible('#unlock'));
  await context.setOffline(false);
  await p.reload();
  assert.ok(await p.isVisible('#choose'));
  console.log('cached reload and reconnect OK');
  const isolated = await browser.newContext({offline:true});
  const local = await isolated.newPage();
  local.on('pageerror', error => errors.push(error));
  local.setDefaultTimeout(4000);
  await local.goto(pathToFileURL(file).href);
  await local.selectOption('#language','de');
  await local.reload();
  assert.equal(await local.getAttribute('html','lang'),'de');
  await local.setInputFiles('#file',image);
  await local.waitForSelector('#picture');
  await local.click('#lock');
  assert.ok(await local.isVisible('#unlock'));
  await local.keyboard.press('Escape');
  await local.click('#help');
  assert.ok((await local.textContent('pre')).includes('MIT License'));
  await isolated.close();
  unlinkSync(file);
  rmdirSync(temp);
  console.log('isolated file offline OK');
  await p.setViewportSize({width:844,height:390});
  await p.addStyleTag({content:'main {padding-left: 48px; padding-right: 48px; padding-bottom: 21px} :root {--bottom:21px}'});
  await p.setInputFiles('#file',image);
  await p.waitForSelector('#picture');
  const landscape = await rect();
  await p.tap('#lock');
  assert.deepEqual(await rect(),landscape);
  await p.keyboard.press('Escape');
  if (await p.isVisible('#expand')) {
    await p.click('#expand');
    await p.waitForFunction(() => Boolean(document.fullscreenElement));
    await p.click('#expand');
    await p.waitForFunction(() => !document.fullscreenElement);
    console.log('fullscreen OK');
  }
  await p.evaluate(() => Object.defineProperty(navigator,'wakeLock',{value:undefined}));
  await p.tap('#lock');
  await p.waitForFunction(() => document.querySelector('#notice').textContent.includes('螢幕'));
  await p.tap('#unlock');
  assert.ok(await p.isVisible('#unlock'));
  await p.keyboard.press('Escape');
  console.log('simulated insets and wake lock fallback OK');
  assert.deepEqual(errors,[]);
  assert.equal(issues.size,0);
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  console.log('Chrome',browser.version());
  try { await run(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
