const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 for(const width of [320,390,1024]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  await page.goto('http://127.0.0.1:8765/production/world-integration/marker-proof.html');
  await page.locator('#map-image').evaluate(i=>i.decode());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(const selector of ['.marker','.district-list button']){
   const buttons=page.locator(selector);assert.equal(await buttons.count(),4);
   for(let i=0;i<4;i++){
    const b=buttons.nth(i),box=await b.boundingBox();assert(box.width>=44&&box.height>=44);
    await b.focus();await b.press('Enter');
    assert(await page.locator('#detail').isVisible());assert(await page.locator('#selected').evaluate(e=>document.activeElement===e));
    await page.locator('#scene').evaluate(i=>i.decode());assert(await page.locator('#scene').evaluate(i=>i.naturalWidth>0));
    assert.match(await page.locator('#aspect').innerText(),/Illustrative aspect:/);
    await page.locator('#back').click();assert(await b.evaluate(e=>document.activeElement===e));
   }
  }
  await page.locator('#layer-mode').check();await page.locator('#map-image').evaluate(i=>i.decode());await page.locator('#fountain').evaluate(i=>i.decode());
  assert(await page.locator('#fountain').isVisible());assert(await page.locator('#shadow').isVisible());
  await page.locator('#fountain-toggle').uncheck();assert(!(await page.locator('#fountain').isVisible()));assert(!(await page.locator('#shadow').isVisible()));
  await page.locator('#fountain-toggle').check();await page.locator('.marker').first().click();await page.keyboard.press('Escape');assert(await page.locator('#overview').isVisible());
  assert.deepEqual(errors,[]);console.log('PASS '+width+'px: 8 district controls, decoded art, focus return, modular toggle, no overflow or runtime/HTTP errors');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
