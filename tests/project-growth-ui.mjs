import assert from 'node:assert/strict';
import path from 'node:path';

export async function checkProjectGrowth({page,browser,base,output,checks}) {
  const root=page.locator('[data-glass-atlas]'), cards=root.locator('[data-atlas-card]'), quick=root.locator('[data-atlas-quick]');
  const stage=root.locator('[data-atlas-stage]'), pause=root.locator('[data-sculpture-pause]'), shape=root.locator('[data-sculpture-shape]');
  await page.goto(base,{waitUntil:'networkidle'});
  const graph=JSON.parse(await root.getAttribute('data-growth'));
  assert.equal(graph.branches.length,6);assert.equal(await cards.count(),6);
  assert.equal(await root.locator('canvas').count(),0);
  for(const width of [2560,1440,768,390,375,320]){
    await page.setViewportSize({width,height:1000});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), 'Page should fit at '+width);
    const frame=await stage.boundingBox();assert(frame&&frame.width>210&&frame.height>=280);
    for(const link of await quick.all()){
      const box=await link.boundingBox();assert(box&&box.width>=44&&box.height>=44);
    }
    const src=await cards.evaluateAll(els=>els.map(el=>getComputedStyle(el).transform));
    assert(src.every(t=>width>768 ? t.startsWith('matrix3d(') : t==='none'), 'Atlas is 3D only above 768px');
    if([1440,390].includes(width))await page.locator('.kinetic-sculpture').screenshot({path:path.join(output,'atlas-glass-'+width+'.png')});
  }
  await page.setViewportSize({width:1440,height:1000});
  await shape.click();assert.equal(await root.getAttribute('data-shape'),'spread');
  await shape.click();assert.equal(await root.getAttribute('data-shape'),'stack');
  await pause.click();assert.equal(await root.getAttribute('data-paused'),'true');
  assert.equal(await root.locator('.atlas-stack').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  const first=quick.nth(0);await first.focus();await first.press('ArrowRight');
  assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('data-atlas-quick')),'1');
  await quick.nth(1).press('Enter');
  assert.equal(await root.getAttribute('data-selected'),'1');
  assert.equal(await root.locator('[data-growth-preview]').getAttribute('href'),graph.branches[1].url);
  assert.equal(await cards.nth(1).getAttribute('data-active'),'true');
  const last=cards.last();await last.click();assert.equal(await root.getAttribute('data-selected'),'5');
  await quick.nth(1).click();
  const dot=root.locator('[data-atlas-record]').first(),tip=root.locator('[data-atlas-tip]');
  const dotBox=await dot.boundingBox();assert(dotBox&&dotBox.width>=44&&dotBox.height>=44);
  await dot.hover({position:{x:4,y:4}});
  assert(await tip.isVisible(), 'Near the corner of the dot hit area should still open the preview');
  const index=Number(await dot.getAttribute('data-atlas-record')), firstRecord=graph.branches[1].records[index];
  assert.equal(await tip.locator('time').getAttribute('datetime'),firstRecord.date);
  assert.equal(await tip.locator('strong').textContent(),firstRecord.title);
  assert.equal(await tip.locator('p').textContent(),firstRecord.description);
  assert.equal(await root.locator('#project-records').getAttribute('open'),null,'Hover does not open full records');
  const tipBox=await tip.boundingBox();assert(tipBox&&tipBox.width>=320);
  await dot.click();assert(await tip.isVisible());await dot.click();
  assert.equal(await root.locator('#project-records').getAttribute('open'),'');
  assert.equal(await root.locator('[data-growth-title-text]').textContent(),firstRecord.title);
  await root.locator('[data-growth-project]').nth(0).click();
  assert.equal(await root.locator('[data-growth-project-link]').getAttribute('href'),graph.branches[0].url);
  const prev=root.locator('[data-growth-previous]');
  if(await prev.isEnabled()){await prev.click();assert.equal(await root.locator('[data-growth-title-text]').textContent(),graph.branches[0].records.at(-2).title);}
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>document.querySelector('[data-glass-atlas]')?.getAttribute('data-paused')==='true');
  assert.equal(await root.locator('.atlas-stack').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.emulateMedia({reducedMotion:'no-preference'});
  const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  try{
    const mobile=await touch.newPage();await mobile.goto(base);
    await mobile.locator('[data-atlas-quick="2"]').tap();
    assert.equal(await mobile.locator('[data-glass-atlas]').getAttribute('data-selected'),'2');
    await mobile.locator('[data-atlas-record]').first().tap();
    assert(await mobile.locator('[data-atlas-tip]').isVisible());
  }finally{await touch.close();}
  const staticCtx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  try{
    const staticPage=await staticCtx.newPage();await staticPage.goto(base);
    assert.equal(await staticPage.locator('[data-atlas-card]').count(),6);
    await staticPage.locator('#project-records > summary').click();
    assert(await staticPage.locator('.growth-projects-static a').first().isVisible());
  }finally{await staticCtx.close();}
  checks.push('glass atlas: six widths, six DOM cards, 44px record hit areas, hover/focus/touch, full records, expansion, pause and no-JS');
}
