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

test('waiting returns after content that is drawn over several frames', async ({ mount, page }) => {
  await mount('<div id="box"></div>');
  await page.locator('#box').evaluate((box) => {
    let step = 0;
    const draw = () => {
      step += 1;
      box.append(document.createElement('i'));
      if (step < 8) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });

  await PageSettled.wait(page);

  expect(await page.locator('#box > i').count()).toBe(8);
});

test('waiting gives up on a page that never stops changing', async ({ mount, page }) => {
  await mount('<div id="box">a</div>');
  await page.locator('#box').evaluate((box) => {
    const draw = () => {
      box.textContent = box.textContent === 'a' ? 'b' : 'a';
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });

  await PageSettled.wait(page);

  await expect(page.locator('#box')).toBeVisible();
});
