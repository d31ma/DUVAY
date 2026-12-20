import { expect, test } from '../setup/component-test.js';
import { Axe } from '../setup/axe.js';
import { DocsPage } from '../setup/docs-page.js';

const NATIVE = '[w-style-pick="native"]';
const BRAND = '[w-style-pick="brand"]';

async function openPage(page, componentServer, theme = 'light') {
  await DocsPage.serveSiteAssets(page);
  await page.addInitScript((value) => localStorage.setItem('w-theme', value), theme);
  await page.goto(componentServer.url('/tests/fixtures/docs-page.html'));
  await page.waitForFunction(() => customElements.get('w-btn'));
  await page.addScriptTag({ url: componentServer.url('/src/duvay.js') });
  await page.evaluate(async (html) => {
    history.replaceState(null, '', '/docs/style-option');
    document.querySelector('[w-page]').innerHTML = html;
    await import('/website/site/scripts/style-switch.js');
  }, DocsPage.content('style-option'));
}

const rootStyle = (page) => page.evaluate(() => document.documentElement.getAttribute('w-style'));

test('the page describes both styles', async ({ page, componentServer }) => {
  await openPage(page, componentServer);
  await expect(page.getByRole('heading', { level: 1, name: 'Style option' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Native' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Brand' })).toBeVisible();
  await expect(page.locator('.api-table')).toBeVisible();
});

test('the switch starts on native and shows what it applies', async ({ page, componentServer }) => {
  await openPage(page, componentServer);
  await expect(page.locator(NATIVE)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(BRAND)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[w-style-current]')).toHaveText('w-style="native"');
});

test('the switch changes the style on the page with WStyle.set', async ({ page, componentServer }) => {
  await openPage(page, componentServer);
  await page.locator(BRAND).click();
  expect(await rootStyle(page)).toBe('brand');
  await expect(page.locator(BRAND)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(NATIVE)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[w-style-current]')).toHaveText('w-style="brand"');
  await page.locator(NATIVE).click();
  expect(await rootStyle(page)).toBe('native');
  await expect(page.locator('[w-style-current]')).toHaveText('w-style="native"');
});

test('brand changes the motion and native restores it', async ({ page, componentServer }) => {
  await openPage(page, componentServer);
  const motion = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--w-motion-duration').trim());
  const skin = () => page.evaluate(() => document.documentElement.getAttribute('w-os'));
  await page.evaluate(() => document.documentElement.setAttribute('w-os', 'ios'));
  await page.locator(BRAND).click();
  expect(await motion()).toBe('180ms');
  expect(await skin()).toBe('');
  await page.locator(NATIVE).click();
  expect(await skin()).toBe('ios');
  expect(await motion()).toBe('350ms');
});

test('the switch works with the keyboard and shows a focus ring', async ({ page, componentServer }) => {
  await openPage(page, componentServer);
  await page.locator(BRAND).focus();
  await expect(page.locator(BRAND)).toBeFocused();
  const outline = await page.locator(BRAND).evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
  await page.keyboard.press('Enter');
  expect(await rootStyle(page)).toBe('brand');
  await page.locator(NATIVE).focus();
  await page.keyboard.press('Space');
  expect(await rootStyle(page)).toBe('native');
});

test('a screenshot of each style is written for review', async ({ page, componentServer }, info) => {
  await openPage(page, componentServer);
  await page.locator('.demo').scrollIntoViewIfNeeded();
  for (const style of ['native', 'brand']) {
    await page.locator(`[w-style-pick="${style}"]`).click();
    await page.locator('.demo').screenshot({ path: info.outputPath(`${style}.png`) });
  }
});

test('the page has no horizontal scroll at 320 px', async ({ page, componentServer }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openPage(page, componentServer);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

for (const theme of ['light', 'dark']) {
  test(`the page passes contrast in the ${theme} theme`, async ({ page, componentServer }) => {
    await openPage(page, componentServer, theme);
    await Axe.inject(page);
    expect(await Axe.violations(page, '[w-page]', ['color-contrast'])).toEqual([]);
  });
}
