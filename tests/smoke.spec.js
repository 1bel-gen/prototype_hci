import { test, expect } from '@playwright/test';

// Opens a page and records console problems and external network requests.
async function open(page, path) {
  const problems = [];
  const external = [];
  page.on('console', (m) => {
    const t = m.text();
    if (m.type() === 'error') problems.push(`console.error: ${t}`);
    if (m.type() === 'warning' && /unknown|unregistered|not registered|may not update/i.test(t))
      problems.push(`warning: ${t}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('request', (r) => {
    if (!r.url().startsWith('https://localhost:4173') && !r.url().startsWith('data:'))
      external.push(r.url());
  });
  await page.goto(path);
  if (path !== '/') await page.waitForFunction(() => document.querySelector('a-scene')?.hasLoaded);
  await page.waitForTimeout(1500); // let fonts and first frames arrive
  return { problems, external };
}

const shot = (page, name) => page.screenshot({ path: `test-results/${name}.png` });

test.use({ deviceScaleFactor: 2 });

test('landing page', async ({ page }) => {
  const { problems, external } = await open(page, '/');
  await expect(page.locator('a.stage')).toHaveCount(2);
  expect(problems).toEqual([]);
  expect(external).toEqual([]);
  await shot(page, 'landing');
});

// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): Stage 1 test for the BureaucracyLens items
// (replaces the kitchen test: same three anchoring types, plus the dark room + flashlight)
test('stage 1: item cards in all three anchors, flashlight turns on in the dark', async ({ page }) => {
  test.setTimeout(120_000);
  const { problems, external } = await open(page, '/stage-1/');
  await expect(page.locator('[hint-card]')).toHaveCount(5);
  expect(await page.evaluate(() => !!document.querySelector('[camera] #flashlight-card'))).toBe(true);
  expect(await page.evaluate(() => !!document.querySelector('#letter #letter-card'))).toBe(true);
  expect(await page.evaluate(() => !!document.querySelector('#folder #folder-card'))).toBe(true);
  expect(await page.evaluate(() => !!document.querySelector('#counter #desk-card'))).toBe(true);
  expect(
    await page.evaluate(() => document.querySelector('#items-card').parentElement.tagName),
  ).toBe('A-SCENE');

  const flashlight = () =>
    page.evaluate(() => document.querySelector('#head').components['glasses-flashlight'].on);
  const title = () =>
    page.evaluate(() => document.querySelector('#flashlight-card').getAttribute('hint-card').title);

  // Starts in the evening: dark room, flashlight switched itself on.
  expect(await flashlight()).toBe(true);
  expect(await title()).toBe('Flashlight ON');
  await shot(page, 'stage-1-dark');

  // L = room light on: flashlight goes off by itself.
  await page.keyboard.press('l');
  expect(await flashlight()).toBe(false);
  expect(await title()).toBe('Flashlight OFF');
  await page.waitForTimeout(300);
  await shot(page, 'stage-1-light');

  // F = manual toggle.
  await page.keyboard.press('f');
  expect(await flashlight()).toBe(true);

  expect(problems).toEqual([]);
  expect(external).toEqual([]);
});
// End of AI-generated code

// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): test for the BureaucracyLens flow
// (replaces the kettle / plant / recipe test, those objects were removed from Stage 2)
test('stage 2: German letter -> offer -> analyse -> summary + calendar / translation', async ({ page }) => {
  test.setTimeout(180_000); // software WebGL + 5 screenshots is slow
  const { problems, external } = await open(page, '/stage-2/?debug=1');
  const visible = (id) =>
    page.evaluate((i) => document.querySelector(i).getAttribute('visible'), id);
  const click = (id) => page.evaluate((i) => document.querySelector(i).emit('click'), id);
  const interactive = (id) =>
    page.evaluate((i) => document.querySelector(i).classList.contains('interactive'), id);
  const state = () =>
    page.evaluate(() => document.querySelector('#letter').components['doc-assistant'].state);
  const letter = () =>
    page.evaluate(() => document.querySelector('#letter-sheet').getAttribute('german-letter'));

  // The old kitchen objects are gone, the letter is there.
  for (const id of ['#kettle', '#mug', '#recipe', '#plant'])
    expect(await page.evaluate((i) => !!document.querySelector(i), id)).toBe(false);
  expect(await visible('#doc-hint')).toBe(false);
  expect(await interactive('#doc-lang-en')).toBe(false); // hidden buttons are not hittable
  await shot(page, 'stage-2-1-letter');

  // Click the letter: the glasses offer help and ask for the language.
  await click('#letter');
  expect(await visible('#doc-hint')).toBe(true);
  expect(await state()).toBe('offer');
  expect(await interactive('#doc-lang-en')).toBe(true);
  expect(await interactive('#doc-view-summary')).toBe(false);
  await page.waitForTimeout(300);
  await shot(page, 'stage-2-2-offer');

  // Choose English: the mocked AI reads the page (scan line), then reports back.
  await page.evaluate(() =>
    document.querySelector('#letter').setAttribute('doc-assistant', 'delay', 4000),
  );
  await click('#doc-lang-en');
  expect(await state()).toBe('processing');
  expect((await letter()).scanning).toBe(true);
  await shot(page, 'stage-2-3-processing');
  await expect.poll(state, { timeout: 20_000 }).toBe('summary');
  expect((await letter()).highlighted).toBe(true);
  expect(await interactive('#doc-lang-en')).toBe(false);
  expect(await interactive('#doc-view-translation')).toBe(true);
  // The letter has a deadline: the Summary asks about the calendar.
  expect(await interactive('#doc-cal-yes')).toBe(true);
  expect(await interactive('#doc-cal-no')).toBe(true);
  await page.waitForTimeout(300);
  await shot(page, 'stage-2-4-summary');

  // Yes -> head-locked notification "Done! It's in your calendar.", question is gone.
  expect(await visible('#toast')).toBe(false);
  expect(await page.evaluate(() => !!document.querySelector('[camera] #toast'))).toBe(true);
  await click('#doc-cal-yes');
  expect(await visible('#toast')).toBe(true);
  expect(
    await page.evaluate(() => document.querySelector('#letter').components['doc-assistant'].calendar),
  ).toBe('added');
  expect(await interactive('#doc-cal-yes')).toBe(false);
  await page.waitForTimeout(300);
  await shot(page, 'stage-2-5-calendar');

  // Switch to the full translation (no calendar buttons there).
  await click('#doc-view-translation');
  expect(await state()).toBe('translation');
  expect(await interactive('#doc-cal-no')).toBe(false);
  await page.waitForTimeout(300);
  await shot(page, 'stage-2-6-translation');

  // Close, then re-open: the saved result comes back without a new analysis.
  await click('#doc-close');
  expect(await visible('#doc-hint')).toBe(false);
  await click('#letter');
  expect(await visible('#doc-hint')).toBe(true);
  expect(await state()).toBe('translation');

  expect(problems).toEqual([]);
  expect(external).toEqual([]);
});
// End of AI-generated code

test('stage 2: gaze mode swaps the input device', async ({ page }) => {
  const { problems } = await open(page, '/stage-2/?input=gaze');
  await expect(page.locator('[gaze-cursor]')).toHaveCount(1);
  await expect(page.locator('[laser-controls]')).toHaveCount(0);
  expect(problems).toEqual([]);
  await shot(page, 'stage-2-gaze');
});

test('left thumbstick walks the rig; VR and AR buttons are enabled', async ({ page }) => {
  await open(page, '/stage-2/');
  expect(
    await page.evaluate(() => document.querySelector('a-scene').getAttribute('xr-mode-ui').XRMode),
  ).toBe('xr');
  await expect(page.locator('.a-enter-ar-button')).toHaveCount(1); // hidden where AR is unsupported
  const z = () => page.evaluate(() => document.querySelector('#rig').object3D.position.z);
  expect(await z()).toBe(0);
  // Push the stick forward for a moment: the user looks towards -Z, so z must decrease.
  await page.evaluate(() =>
    document.querySelector('#left-hand').emit('thumbstickmoved', { x: 0, y: -1 }),
  );
  await page.waitForTimeout(500);
  await page.evaluate(() =>
    document.querySelector('#left-hand').emit('thumbstickmoved', { x: 0, y: 0 }),
  );
  expect(await z()).toBeLessThan(-0.2);
});
