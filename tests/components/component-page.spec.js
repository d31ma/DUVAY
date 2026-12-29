import { expect, test } from '../setup/component-test.js';

test('a mounted part uses the whole width of the test page at desktop size', async ({ mount, page }) => {
  await mount('<w-card>content</w-card>');

  const width = await page.locator('#root').evaluate((root) => root.offsetWidth);

  expect(width).toBe(page.viewportSize().width);
});
