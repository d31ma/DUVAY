import { expect, test } from '../setup/component-test.js';

const CASES = [
  ['ga-half', { rowGap: '2px', columnGap: '2px' }],
  ['ga-1-half', { rowGap: '6px', columnGap: '6px' }],
  ['mt-half', { marginTop: '2px' }],
  ['flex-wrap-reverse', { flexWrap: 'wrap-reverse' }],
  ['w-flex-rest', { flexGrow: '1', flexShrink: '1', flexBasis: '0%' }],
  ['w-flex-basis-10', { flexGrow: '1', flexShrink: '1', flexBasis: '160px' }],
  ['w-flex-basis-12', { flexGrow: '1', flexShrink: '1', flexBasis: '192px' }],
  ['w-flex-basis-14', { flexGrow: '1', flexShrink: '1', flexBasis: '224px' }],
  ['w-flex-basis-16', { flexGrow: '1', flexShrink: '1', flexBasis: '256px' }],
  ['w-flex-basis-18', { flexGrow: '1', flexShrink: '1', flexBasis: '288px' }],
  ['w-grid-cols-1', { gridTemplateColumns: 'minmax(0px, 1fr)' }],
  ['w-col-span-full', { gridColumnStart: '1', gridColumnEnd: '-1' }],
  ['align-content-center', { alignContent: 'center' }],
  ['w-justify-items-center', { justifyItems: 'center' }],
  ['w-place-items-center', { alignItems: 'center', justifyItems: 'center' }],
  ['w-align-middle', { verticalAlign: 'middle' }],
  ['w-width-px', { width: '1px' }],
  ['w-h-7', { height: '28px' }],
  ['w-min-w-13', { minWidth: '52px' }],
  ['w-min-h-13', { minHeight: '52px' }],
  ['w-min-h-screen', { minHeight: '720px' }],
];

const LOOKS = [
  ['native', 'light'],
  ['native', 'dark'],
  ['brand', 'light'],
  ['brand', 'dark'],
];

function setLook(page, style, theme) {
  return page.evaluate(([styleName, themeName]) => {
    document.documentElement.setAttribute('w-style', styleName);
    document.documentElement.setAttribute('w-theme', themeName);
  }, [style, theme]);
}

function readStyles(page, names) {
  return page.locator('#subject').evaluate((element, properties) => {
    const computed = getComputedStyle(element);
    return Object.fromEntries(properties.map((property) => [property, computed[property]]));
  }, names);
}

for (const [style, theme] of LOOKS) {
  for (const [className, expected] of CASES) {
    test(`${className} in style ${style}, theme ${theme}`, async ({ mount, page }) => {
      await mount(`<div id="subject" class="${className}"></div>`);
      await setLook(page, style, theme);
      expect(await readStyles(page, Object.keys(expected))).toEqual(expected);
    });
  }
}

test('a wider breakpoint gap wins over a half step gap', async ({ mount, page }) => {
  await mount('<div id="subject" class="ga-half ga-sm-4"></div>');
  expect(await readStyles(page, ['rowGap'])).toEqual({ rowGap: '16px' });
});

test('a half step margin wins over an all sides margin', async ({ mount, page }) => {
  await mount('<div id="subject" class="ma-0 mt-half"></div>');
  expect(await readStyles(page, ['marginTop'])).toEqual({ marginTop: '2px' });
});
