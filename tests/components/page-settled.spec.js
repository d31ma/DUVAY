import { expect, test } from '../setup/component-test.js';
import { PageSettled } from '../setup/page-settled.js';

// The docs picture check must not take a picture while something still moves.

test('waiting returns after a slide ends, not while it runs', async ({ mount, page }) => {
  await mount('<div id="box" style="width:50px;transform:translateX(-100px);transition:transform 800ms">a</div>');
  await page.locator('#box').evaluate((box) => {
    box.getBoundingClientRect();
    box.style.transform = 'translateX(0px)';
  });

  await PageSettled.wait(page);

  await expect(page.locator('#box')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)', { timeout: 1 });
});

test('waiting returns although an endless animation runs', async ({ mount, page }) => {
  await mount('<w-progress-circular indeterminate></w-progress-circular>');

  await PageSettled.wait(page);

  expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);
});
