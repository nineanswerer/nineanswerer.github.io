import assert from 'node:assert/strict';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { branchPoint, growthCamera, projectPoint, recordProgress } from '../src/project-growth.ts';

export async function checkProjectGrowth({ page, browser, base, output, checks }) {
  const pause = page.locator('[data-sculpture-pause]');
  const canvas = page.locator('[data-sculpture-canvas]');
  const sculpture = page.locator('[data-sculpture]');
  const archive = page.locator('#project-records');
  const summary = archive.locator(':scope > summary');
  const picture = async () => createHash('sha256').update(await canvas.evaluate(element => element.toDataURL())).digest('hex');
  const wait = ms => page.waitForTimeout(ms);
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.removeItem('sculpture-paused'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.mouse.move(0, 0);
  assert.equal(await sculpture.getAttribute('data-paused'), 'false');
  const rotating = await picture(); await wait(200);
  assert.notEqual(await picture(), rotating, 'The visible sculpture should rotate');
  await pause.click(); await page.mouse.move(0, 0);
  const paused = await picture(); await wait(200);
  assert.equal(await picture(), paused, 'Pause should stop drawing movement');
  await pause.click(); await page.mouse.move(0, 0);
  await wait(100); const resumed = await picture(); await wait(200);
  assert.notEqual(await picture(), resumed, 'Resume should rotate even while its button has focus');
  await pause.click(); await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await sculpture.getAttribute('data-paused'), 'true', 'Pause choice should survive reload');

  assert.equal(await archive.getAttribute('open'), null, 'Full archive is closed by default');
  await summary.click();
  for (const width of [2560, 1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 }); await wait(80);
    const layout = await page.evaluate(() => {
      const figure = document.querySelector('.kinetic-sculpture').getBoundingClientRect();
      const copy = document.querySelector('.manifesto-copy').getBoundingClientRect();
      const stage = document.querySelector('.sculpture-stage').getBoundingClientRect();
      const heading = document.querySelector('.manifesto-copy h1');
      return { scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth,
        left: stage.left, right: stage.right, copyRight: copy.right, figureLeft: figure.left,
        headingWidth: heading.clientWidth, headingScroll: heading.scrollWidth,
        headingHeight: heading.getBoundingClientRect().height, lineHeight: parseFloat(getComputedStyle(heading).lineHeight) };
    });
    assert.ok(layout.scroll <= layout.client + 1, `Homepage overflow at ${width}`);
    assert.ok(layout.left >= 12 && layout.right <= layout.client - 12, `Canvas needs visible margins at ${width}`);
    assert.ok(layout.headingScroll <= layout.headingWidth + 1, `Headline overflows at ${width}`);
    assert.ok(layout.headingHeight <= layout.lineHeight * 2 + 1, `Headline punctuation wraps at ${width}`);
    const reading = await page.locator('[data-growth-description]').evaluate(element => ({ font: parseFloat(getComputedStyle(element).fontSize), width: element.getBoundingClientRect().width }));
    assert.ok(reading.font >= 16, `Record text must stay readable at ${width}`);
    if (width >= 1280) assert.ok(reading.width >= 500, 'Records need a real reading column');
    if (width > 900) assert.ok(layout.copyRight + 20 <= layout.figureLeft, `Text and figure overlap at ${width}`);
    for (const button of await page.locator('.sculpture-controls button, .growth-projects button, .growth-record-nav button').all()) {
      const bounds = await button.boundingBox();
      assert.ok(bounds && bounds.x >= 12 && bounds.x + bounds.width <= width - 12, `Control clipped at ${width}`);
      assert.ok(bounds.height >= 43, 'Touch targets should be at least 44px high');
    }
    if ([2560, 1440, 390].includes(width)) await page.locator('.manifesto').screenshot({ path: path.join(output, `growth-home-${width}.png`) });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await summary.click();
  await canvas.focus(); await canvas.press('Enter');
  assert.equal(await summary.evaluate(el => el === document.activeElement), true, 'Enter opens the record reader and gives keyboard access');
  await summary.click();
  await canvas.focus(); const original = await picture();
  await canvas.press('ArrowRight'); assert.notEqual(await picture(), original, 'Keyboard rotation should affect the actual drawing');
  await canvas.press('Home');
  const bounds = await canvas.boundingBox();
  const grabX = bounds.x + bounds.width / 2, grabY = bounds.y + bounds.height * .84;
  await page.mouse.move(grabX, grabY);
  const beforeGrab = await picture();
  await page.mouse.down();
  await page.mouse.move(grabX + 3, grabY);
  assert.equal(await picture(), beforeGrab, 'A tiny click movement should not rotate');
  await page.mouse.move(grabX + 70, grabY + 10, { steps: 8 });
  assert.notEqual(await picture(), beforeGrab, 'A real mouse drag should rotate');
  assert.equal(await canvas.evaluate(element => getComputedStyle(element).cursor), 'grabbing');
  await page.mouse.up(); await page.mouse.move(0, 0);
  assert.equal(await sculpture.getAttribute('data-paused'), 'true', 'Manual rotation should visibly pause autoplay');
  const released = await picture(); await wait(200);
  assert.equal(await picture(), released, 'Releasing a manual drag should hold the chosen angle');
  // Pointer capture must finish a quick drag even when the pointer leaves the canvas.
  await page.mouse.move(grabX, grabY); await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width + 30, grabY, { steps: 6 });
  await page.mouse.up();
  assert.equal(await canvas.evaluate(element => element.classList.contains('is-dragging')), false);
  await canvas.press('Home'); await page.mouse.move(0, 0);
  const graph = JSON.parse(await sculpture.getAttribute('data-growth'));
  const camera = growthCamera(graph.branches.length, bounds.width, bounds.height);
  const targetBranch = graph.branches.findIndex(branch => branch.records.length === 1);
  const target = projectPoint(branchPoint(targetBranch, graph.branches.length, recordProgress(0, 1)), -.24, 0, bounds.width, bounds.height, camera);
  await page.mouse.move(bounds.x + target.x, bounds.y + target.y);
  assert.ok(await page.locator('[data-growth-tooltip]').isVisible(), 'An actual point shows its date and summary');
  assert.equal(await page.locator('[data-growth-tooltip] time').getAttribute('datetime'), graph.branches[targetBranch].records[0].date);
  assert.equal(await archive.getAttribute('open'), null, 'Hover alone must not expand the archive');
  await page.mouse.click(bounds.x + target.x, bounds.y + target.y);
  assert.equal(await archive.getAttribute('open'), '', 'Point activation opens the archive');
  assert.equal(await page.locator('[data-growth-project-link]').textContent(), graph.branches[targetBranch].title, 'Clicking a rendered node should select its real record');
  assert.equal(await sculpture.getAttribute('data-paused'), 'true', 'Reading a node should pause rotation');

  const historyBranch = graph.branches.findIndex(branch => branch.records.length > 1);
  await page.locator(`[data-growth-project="${historyBranch}"]`).click();
  const latest = graph.branches[historyBranch].records.at(-1);
  assert.ok((await page.locator('[data-growth-title]').textContent()).includes(latest.title));
  await page.locator('[data-growth-page="0"]').click();
  assert.ok((await page.locator('[data-growth-title]').textContent()).includes(graph.branches[historyBranch].records[0].title), 'The oldest record must be reachable by its page');
  assert.equal(await page.locator('[data-growth-previous]').isDisabled(), true);
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-growth-page')), '0', 'Page changes should retain keyboard focus');
  await page.locator(`[data-growth-page="${graph.branches[historyBranch].records.length - 1}"]`).click();
  assert.ok((await page.locator('[data-growth-title]').textContent()).includes(latest.title));
  assert.equal(await page.locator('[data-growth-next]').isDisabled(), true);
  await page.locator('[data-growth-previous]').click();
  const previous = graph.branches[historyBranch].records.at(-2);
  assert.ok((await page.locator('[data-growth-title]').textContent()).includes(previous.title));
  await page.locator('[data-growth-title]').click();
  assert.equal(new URL(page.url()).pathname, previous.url, 'The selected record should navigate to its actual article or project');
  await page.goto(base, { waitUntil: 'networkidle' });
  await summary.click();
  await page.locator(`[data-growth-project="${historyBranch}"]`).click();
  await page.locator('[data-growth-project-link]').click();
  assert.equal(new URL(page.url()).pathname, graph.branches[historyBranch].url, 'Project entry should navigate');
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.locator('[data-sculpture-shape]').click();
  await wait(1500);
  assert.equal(await sculpture.getAttribute('data-shape'), 'spread');
  const spread = await picture(); await wait(180);
  assert.equal(await picture(), spread, 'Expansion should settle while paused');
  await page.locator('[data-sculpture-shape]').click(); await wait(1500);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await sculpture.getAttribute('data-paused'), 'true');
  const reduced = await picture(); await wait(200); assert.equal(await picture(), reduced);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Moving the live drawing offscreen must stop its loop, even after an explicit resume.
  await pause.click(); await page.mouse.move(0, 0);
  await page.locator('#journal').scrollIntoViewIfNeeded(); await wait(200);
  const offscreen = await picture(); await wait(200); assert.equal(await picture(), offscreen);
  await page.goto(base, { waitUntil: 'networkidle' });
  if (await sculpture.getAttribute('data-paused') === 'false') await pause.click();
  await summary.click();
  await page.locator('.growth-records-index summary').click();
  const recordLink = page.locator('[data-growth-record]').first();
  const recordUrl = await recordLink.getAttribute('href');
  await recordLink.focus(); await page.keyboard.press('Enter');
  await page.waitForURL(url => url.pathname === recordUrl);
  assert.equal(new URL(page.url()).pathname, recordUrl, 'The keyboard should open a record directly');

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const phone = await mobile.newPage();
  await phone.goto(base, { waitUntil: 'networkidle' });
  await phone.locator('#project-records > summary').tap();
  await phone.locator('[data-growth-project="1"]').tap();
  assert.equal(await phone.locator('[data-growth-project="1"]').getAttribute('aria-pressed'), 'true');
  await phone.locator('[data-sculpture-canvas]').scrollIntoViewIfNeeded();
  const mobileCanvas = phone.locator('[data-sculpture-canvas]');
  const box = await mobileCanvas.boundingBox();
  const mobilePicture = await mobileCanvas.evaluate(element => element.toDataURL());
  const cdp = await mobile.newCDPSession(phone);
  const x = box.x + box.width / 2, y = Math.max(140, box.y + box.height / 2);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 6; step++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + step * 12, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.ok(await mobileCanvas.evaluate(element => element.toDataURL()) !== mobilePicture, 'Horizontal touch should rotate');
  const scrollBefore = await phone.evaluate(() => scrollY);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 8; step++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - step * 16 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await phone.waitForTimeout(200);
  assert.ok(await phone.evaluate(() => scrollY) > scrollBefore + 30, 'Vertical touch over the canvas should scroll the page');
  await mobile.close();

  for (const mode of ['no-js', 'no-canvas']) {
    const fallback = await browser.newContext({ javaScriptEnabled: mode !== 'no-js', viewport: { width: 390, height: 844 } });
    if (mode === 'no-canvas') await fallback.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    const reader = await fallback.newPage(); await reader.goto(base, { waitUntil: 'networkidle' });
    assert.ok(await reader.locator('.sculpture-fallback').isVisible(), `${mode} needs the static project drawing`);
    assert.equal(await reader.locator('.sculpture-controls').isVisible(), false);
    await reader.locator('#project-records > summary').click();
    await reader.locator('.growth-records-index summary').click();
    assert.ok(await reader.locator('[data-growth-record]').first().isVisible());
    await reader.locator('[data-growth-record]').first().click();
    assert.notEqual(new URL(reader.url()).pathname, '/'); await fallback.close();
  }
  checks.push('project growth: six widths, real-node picking, mouse drag/capture/release, keyboard/touch, pause/resume/persistence, history navigation, reduced motion, offscreen and static fallbacks');
}
