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
  ['w-grid-auto-cols-1', { gridAutoColumns: 'minmax(0px, 1fr)' }],
  ['w-grid-flow-column', { gridAutoFlow: 'column' }],
  ['w-grid-cols-4', { gridTemplateColumns: 'repeat(4, minmax(0px, 1fr))' }],
  ['w-flex-basis-full', { flexGrow: '0', flexShrink: '1', flexBasis: '100%' }],
  ['w-col-start-2', { gridColumnStart: '2' }],
  ['w-col-start-3', { gridColumnStart: '3' }],
  ['w-row-start-1', { gridRowStart: '1' }],
  ['w-row-start-2', { gridRowStart: '2' }],
  ['align-content-start', { alignContent: 'flex-start' }],
  ['w-justify-items-start', { justifyItems: 'start' }],
  ['w-justify-self-start', { justifySelf: 'flex-start' }],
  ['w-text-break-all', { wordBreak: 'break-all' }],
  ['w-list-none', { listStyleType: 'none' }],
  ['w-list-decimal', { listStyleType: 'decimal' }],
  ['w-invisible', { visibility: 'hidden' }],
  ['w-overscroll-contain', { overscrollBehaviorX: 'contain', overscrollBehaviorY: 'contain' }],
  ['w-z-sticky', { zIndex: '10' }],
  ['w-z-overlay', { zIndex: '50' }],
  ['inset-x-0', { left: '0px', right: '0px' }],
  ['w-min-h-full', { minHeight: '100%' }],
  ['justify-start', { justifyContent: 'flex-start' }],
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

test('a full flex basis wins over a flex shorthand', async ({ mount, page }) => {
  await mount('<div id="subject" class="w-flex-1 w-flex-basis-full"></div>');
  expect(await readStyles(page, ['flexBasis'])).toEqual({ flexBasis: '100%' });
});

const WIDTH_CASES = [
  ['d-sm-none', 599, 'block'],
  ['d-sm-none', 600, 'none'],
  ['d-none d-sm-block', 599, 'none'],
  ['d-none d-sm-block', 600, 'block'],
  ['d-none d-sm-flex', 599, 'none'],
  ['d-none d-sm-flex', 600, 'flex'],
  ['d-md-none', 959, 'block'],
  ['d-md-none', 960, 'none'],
  ['d-none d-md-block', 959, 'none'],
  ['d-none d-md-block', 960, 'block'],
  ['d-none d-md-flex', 959, 'none'],
  ['d-none d-md-flex', 960, 'flex'],
  ['d-sm-flex d-md-none', 960, 'none'],
  ['d-sm-none d-md-flex', 960, 'flex'],
  ['w-row d-sm-none', 600, 'none'],
  ['w-line-clamp-2 d-sm-none', 600, 'none'],
];

for (const [classNames, width, display] of WIDTH_CASES) {
  test(`${classNames} at ${width}px shows ${display}`, async ({ mount, page }) => {
    await page.setViewportSize({ width, height: 720 });
    await mount(`<div id="subject" class="${classNames}"></div>`);
    expect(await readStyles(page, ['display'])).toEqual({ display });
  });
}
