import assert from 'node:assert/strict';
import path from 'node:path';

export async function checkMobilePortfolio({browser,base,output,checks}) {
  const touch=await browser.newContext({viewport:{width:375,height:900},isMobile:true,hasTouch:true,reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
  try {
    const page=await touch.newPage();
    for(const width of [320,375,390,430,600,720,721,767,768]) {
      await page.setViewportSize({width,height:900});
      await page.goto(base);
      await page.evaluate(()=>document.fonts.ready);
      const header=page.locator('.site-header');
      assert.equal(await header.locator('.desktop-nav').isVisible(),false);
      assert.equal(await header.locator('.search-link span').isVisible(),false);
      for (const selector of ['.search-link','.theme-toggle','.mobile-nav summary']) {
        const rect=await header.locator(selector).boundingBox();
        assert(rect?.width>=44 && rect?.height>=44,selector+' hit area at '+width);
      }
      const overflow=await page.evaluate(()=>{
        const title=document.querySelector('#home-title'), box=title.getBoundingClientRect();
        const range=document.createRange();range.selectNodeContents(title);
        const titleFits=[...range.getClientRects()].every(r=>r.left>=box.left-2&&r.right<=box.right+2);
        const cards=[...document.querySelectorAll('.atlas-card')];
        const band=document.querySelector('.kinetic-band');
        const slices=[...document.querySelectorAll('.tool-slice')];
        return {
          body:document.documentElement.scrollWidth,
          titleFits, flat:cards.every(c=>getComputedStyle(c).transform==='none'),
          trackClipped:['clip','hidden'].includes(getComputedStyle(band).overflowX),
          sliceFits:slices.length===3&&slices.every(c=>c.scrollWidth<=c.clientWidth+1),
        };
      });
      assert.deepEqual(overflow,{body:width,titleFits:true,flat:true,trackClipped:true,sliceFits:true},'Mobile geometry at '+width);
      for(const button of await page.locator('[data-atlas-quick]').all()){
        const rect=await button.boundingBox();
        assert(rect?.width>=40&&rect?.height>=40,'Atlas hit area at '+width);
      }
      const copy=page.locator('[data-copy-contact]');
      assert((await copy.boundingBox())?.height>=44);
      if(width===375||width===768) {
        const menu=header.locator('.mobile-nav');
        await menu.locator('summary').tap();
        assert.equal(await menu.locator('nav a:visible').count(),5);
        const rect=await menu.locator('nav').boundingBox();
        assert(rect.x>=0&&rect.x+rect.width<=width);
        if(width===375)await header.screenshot({path:path.join(output,'mobile-menu-375.png')});
        await page.keyboard.press('Escape');
        assert.equal(await menu.getAttribute('open'),null);
        assert(await menu.locator('summary').evaluate(el=>el===document.activeElement));
      }
      if(width===375){
        await page.locator('[data-atlas-card="4"]').tap();
        assert.equal(await page.locator('[data-glass-atlas]').getAttribute('data-selected'),'4');
        await page.locator('[data-atlas-record]').first().tap();
        assert(await page.locator('[data-atlas-tip]').isVisible());
        await copy.tap();
        assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await copy.getAttribute('data-copy-contact'));
      }
      if(width===375||width===430||width===768) await page.screenshot({path:path.join(output,'mobile-home-'+width+'.png'),fullPage:true,animations:'disabled'});
    }
    await page.setViewportSize({width:375,height:900});
    for (const route of ['/projects/','/projects/storagescope/','/writing/','/writing/solaris-drift-flight-review/','/about/','/search/','/project-records/']) {
      await page.goto(base+route);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375,route);
    }
    await page.setViewportSize({width:769,height:900});
    await page.goto(base);
    assert(await page.locator('.desktop-nav').isVisible());
    assert.equal(await page.locator('.mobile-nav').isVisible(),false);
    assert((await page.locator('.atlas-card').first().evaluate(el=>getComputedStyle(el).transform)).startsWith('matrix3d('));
    checks.push('Mobile 320-768px: no page overflow, flat Atlas, readable tools, menu and clipboard; desktop resumes at 769px');
  } finally { await touch.close(); }
}
