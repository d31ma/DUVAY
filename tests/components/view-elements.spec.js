import { expect, test } from '../setup/component-test.js';

// Elements that are one fixed view of another component, or one visible part.

const calendars = [
  ['w-calendar-daily', 'day'],
  ['w-calendar-weekly', 'week'],
  ['w-calendar-monthly', 'month'],
  ['w-calendar-category', 'category'],
];

for (const [tag, view] of calendars) {
  test(`${tag} draws the ${view} view of the calendar`, async ({ mount, page }) => {
    await mount(`<${tag} value="2026-03-10" categories="Room A,Room B"></${tag}>`);

    await expect(page.locator(`#root > ${tag} [data-view="${view}"]`)).toBeVisible();
  });
}

test('w-barline draws one bar for each value', async ({ mount, page }) => {
  await mount('<w-barline values="3,8,5" label="Sales"></w-barline>');

  await expect(page.locator('#root > w-barline svg rect')).toHaveCount(3);
});

test('w-trendline draws a line through the values', async ({ mount, page }) => {
  await mount('<w-trendline values="3,8,5" label="Visits"></w-trendline>');

  await expect(page.locator('#root > w-trendline svg path').first()).toBeVisible();
  await expect(page.locator('#root > w-trendline svg rect')).toHaveCount(0);
});

test('w-color-picker-preview shows the colour of its value', async ({ mount, page }) => {
  await mount('<w-color-picker-preview value="#ff0000">Red</w-color-picker-preview>');

  const swatch = page.locator('#root .w-color-preview');

  await expect(swatch).toBeVisible();
  expect(await swatch.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe('rgb(255, 0, 0)');
});

test('w-slider-thumb is a round handle', async ({ mount, page }) => {
  await mount('<w-slider-thumb></w-slider-thumb>');

  const box = await page.locator('#root .w-slider-thumb').boundingBox();

  expect(box.width).toBeGreaterThan(8);
  expect(box.height).toBe(box.width);
});

test('w-slider-track is a bar filled to its value', async ({ mount, page }) => {
  await mount('<div style="width:200px"><w-slider-track value="25"></w-slider-track></div>');

  const track = await page.locator('#root .w-slider-track').boundingBox();
  const fill = await page.locator('#root .w-slider-track__fill').boundingBox();

  expect(track.width).toBe(200);
  expect(fill.width).toBe(50);
});
