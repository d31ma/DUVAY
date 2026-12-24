import { DemoContent } from '../setup/demo-content.js';
import { expect, test } from '../setup/component-test.js';

const demo = (inner) => `<div class="demo-preview" style="width:300px;height:100px;padding:16px">${inner}</div>`;

test('the example check finds an empty example', async ({ page }) => {
  await page.setContent(demo('<span></span>'));

  expect(await DemoContent.faults(page, 'pie-segment')).toEqual(['example shows nothing']);
});

test('the example check finds an example that shows only its name', async ({ page }) => {
  await page.setContent(demo('<div style="background:#ddd">Icon Btn</div>'));

  expect(await DemoContent.faults(page, 'icon-btn')).toEqual(['example shows only its name: "icon-btn"']);
});

test('the example check accepts painted content without text', async ({ page }) => {
  await page.setContent(demo('<span style="display:block;width:48px;height:48px;background:#1f6f8b"></span>'));

  expect(await DemoContent.faults(page, 'heatmap-cell')).toEqual([]);
});
