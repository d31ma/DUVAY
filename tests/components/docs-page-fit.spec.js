import { PageFit } from '../setup/page-fit.js';
import { expect, test } from '../setup/component-test.js';

const faultsOf = (page) => page.evaluate(`(${PageFit.faults.toString().replace(/^faults/, 'function')})()`);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
});

test('the page fit check finds a sideways scroll and overflowing text', async ({ page }) => {
  await page.setContent('<div style="width:600px">wide</div><p style="width:40px">averyveryverylongword</p>');

  const faults = await faultsOf(page);

  expect(faults[0]).toContain('page scrolls sideways');
  expect(faults.some((fault) => fault.startsWith('text overflows p'))).toBe(true);
});

test('the page fit check accepts wrapped text and a box that scrolls itself', async ({ page }) => {
  await page.setContent('<p>short words that wrap</p><pre style="overflow-x:auto;width:100px">averyveryveryverylongline</pre>');

  expect(await faultsOf(page)).toEqual([]);
});

test('the page fit check finds a table header word broken over lines', async ({ page }) => {
  await page.setContent('<table><tr><th style="display:block;width:30px;overflow-wrap:anywhere">Default</th></tr></table>');

  expect(await faultsOf(page)).toContain('word broken in a table header: "Default"');
});
