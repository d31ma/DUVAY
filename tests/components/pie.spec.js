import { expect, test } from '../setup/component-test.js';

const RED = 'rgb(255,0,0)';
const BLUE = 'rgb(0,0,255)';
const OTHER = 'other';
const RING = 0.43;
const INSIDE = 0.2;
const HALVES = `[{"title":"A","value":1,"color":"#ff0000"},{"title":"B","value":1,"color":"#0000ff"}]`;

async function coloursAt(page, selector, radius, angles) {
  const picture = await page.locator(selector).screenshot();
  return page.evaluate(async ({ source, distance, degrees, known, other }) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    return degrees.map((degree) => {
      const turn = degree * Math.PI / 180;
      const x = Math.round(image.width * (0.5 + distance * Math.sin(turn)));
      const y = Math.round(image.height * (0.5 - distance * Math.cos(turn)));
      const [red, green, blue] = context.getImageData(x, y, 1, 1).data;
      const colour = `rgb(${red},${green},${blue})`;
      return known.includes(colour) ? colour : other;
    });
  }, { source: `data:image/png;base64,${picture.toString('base64')}`, distance: radius, degrees: angles, known: [RED, BLUE], other: OTHER });
}

test('w-pie-segment draws a ring from the top with the length of its value by default', async ({ mount, page }) => {
  await mount('<w-pie-segment id="segment" value="50" color="#ff0000"></w-pie-segment>');

  expect(await coloursAt(page, '#segment .w-pie-chart', RING, [10, 90, 170, 190, 270, 350])).toEqual([RED, RED, RED, OTHER, OTHER, OTHER]);
  expect(await coloursAt(page, '#segment .w-pie-chart', INSIDE, [90])).toEqual([OTHER]);
});

test('w-pie-segment turns its start by rotate and keeps the arc length', async ({ mount, page }) => {
  await mount('<w-pie-segment id="segment" value="25" color="#ff0000" rotate="90"></w-pie-segment>');

  expect(await coloursAt(page, '#segment .w-pie-chart', RING, [45, 100, 170, 190])).toEqual([OTHER, RED, RED, OTHER]);
});

test('w-pie-segment reads inner-cut', async ({ mount, page }) => {
  await mount('<w-pie-segment id="segment" value="50" inner-cut="30"></w-pie-segment>');

  await expect(page.locator('#segment .w-pie-chart')).toHaveCSS('--w-pie-inner-cut', '30%');
});

test('w-pie without inner-cut draws a full pie whose slices match their values', async ({ mount, page }) => {
  await mount(`<w-pie id="pie" items='${HALVES}'></w-pie>`);

  expect(await coloursAt(page, '#pie .w-pie-chart', RING, [10, 90, 170, 190, 270, 350])).toEqual([RED, RED, RED, BLUE, BLUE, BLUE]);
  expect(await coloursAt(page, '#pie .w-pie-chart', INSIDE, [90, 270])).toEqual([RED, BLUE]);
});

test('w-pie with inner-cut 0 has no hole', async ({ mount, page }) => {
  await mount(`<w-pie id="pie" inner-cut="0" items='${HALVES}'></w-pie>`);

  expect(await coloursAt(page, '#pie .w-pie-chart', INSIDE, [90, 270])).toEqual([RED, BLUE]);
});
