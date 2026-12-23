import { expect, test } from '../setup/component-test.js';

const DRAWER = { tag: 'w-navigation-drawer', styled: '.w-navigation-drawer' };
const BAR = { tag: 'w-bottom-navigation', styled: '.w-bottom-navigation' };
const ITEM = { tag: 'w-bottom-nav-item', styled: '.w-bottom-nav-item' };

const STYLES = [
  { ...DRAWER, attribute: 'width', property: '--w-drawer-width' },
  { ...DRAWER, attribute: 'rail-width', property: '--w-drawer-rail-width' },
  { ...DRAWER, attribute: 'color', property: '--w-drawer-bg' },
  { ...DRAWER, attribute: 'order', property: 'order' },
  { ...BAR, attribute: 'color', property: '--w-bottom-nav-color' },
  { ...BAR, attribute: 'bg-color', property: '--w-bottom-nav-bg' },
  { ...BAR, attribute: 'height', property: '--w-bottom-nav-height' },
  { ...BAR, attribute: 'order', property: 'order' },
  { ...ITEM, attribute: 'color', property: '--w-bottom-nav-item-color' },
];

const CLASSES = [
  { ...DRAWER, attribute: 'elevation' },
  { ...BAR, attribute: 'elevation' },
  { ...BAR, attribute: 'density' },
];

const HOSTILE = [
  '1); position: fixed; --y: (',
  '1; position: fixed',
  '"><img id="injected">',
  '1"><img id="injected">',
  '1" data-injected="yes',
  '1px /*',
];

async function apply(page, { styled }, attribute, value) {
  return page.locator('#host').evaluate((host, [attr, selector, next]) => {
    host.setAttribute(attr, next);
    const element = /** @type {HTMLElement} */ (host.querySelector(selector));
    return {
      injected: document.querySelectorAll('#injected, [data-injected]').length,
      declarations: Array.from(element.style),
    };
  }, [attribute, styled, value]);
}

for (const item of STYLES) {
  const { tag, attribute, property } = item;
  test(`${tag} ${attribute} cannot add a style declaration or markup`, async ({ mount, page }) => {
    await mount(`<${tag} id="host">Links</${tag}>`);

    for (const value of HOSTILE) {
      const found = await apply(page, item, attribute, value);
      const extra = found.declarations.filter((name) => name !== property);
      expect({ injected: found.injected, extra }, JSON.stringify(value)).toEqual({ injected: 0, extra: [] });
    }
  });
}

for (const item of CLASSES) {
  const { tag, attribute } = item;
  test(`${tag} ${attribute} cannot add markup through its class`, async ({ mount, page }) => {
    await mount(`<${tag} id="host">Links</${tag}>`);

    for (const value of HOSTILE) {
      const found = await apply(page, item, attribute, value);
      expect(found.injected, JSON.stringify(value)).toBe(0);
    }
  });
}

const NORMAL = [
  { ...DRAWER, attribute: 'width', value: '300', property: '--w-drawer-width', result: '300px' },
  { ...DRAWER, attribute: 'width', value: 'calc(100% - 2rem)', property: '--w-drawer-width', result: 'calc(100% - 2rem)' },
  { ...DRAWER, attribute: 'rail-width', value: 'var(--rail, 4rem)', property: '--w-drawer-rail-width', result: 'var(--rail, 4rem)' },
  { ...DRAWER, attribute: 'order', value: '-1', property: 'order', result: '-1' },
  { ...BAR, attribute: 'height', value: '64', property: '--w-bottom-nav-height', result: '64px' },
  { ...BAR, attribute: 'height', value: '4.5rem', property: '--w-bottom-nav-height', result: '4.5rem' },
  { ...BAR, attribute: 'order', value: '2', property: 'order', result: '2' },
];

for (const item of NORMAL) {
  const { tag, attribute, value, property, result, styled } = item;
  test(`${tag} ${attribute}="${value}" is kept`, async ({ mount, page }) => {
    await mount(`<${tag} id="host">Links</${tag}>`);
    await apply(page, item, attribute, value);

    const found = await page.locator(`#host > ${styled}`).evaluate(
      (element, name) => /** @type {HTMLElement} */ (element).style.getPropertyValue(name).trim(),
      property,
    );
    expect(found).toBe(result);
  });
}

const TOKENS = [
  { ...DRAWER, attribute: 'color', property: '--w-drawer-bg' },
  { ...BAR, attribute: 'color', property: '--w-bottom-nav-color' },
  { ...BAR, attribute: 'bg-color', property: '--w-bottom-nav-bg' },
  { ...ITEM, attribute: 'color', property: '--w-bottom-nav-item-color' },
];

for (const item of TOKENS) {
  const { tag, attribute, property, styled } = item;
  test(`${tag} ${attribute} still takes a palette token`, async ({ mount, page }) => {
    await mount(`<${tag} id="host">Links</${tag}>`);
    await apply(page, item, attribute, 'on-primary');

    await expect(page.locator(`#host > ${styled}`)).toHaveAttribute('style', `${property}: var(--w-on-primary);`);
  });
}

test('class values still apply', async ({ mount, page }) => {
  await mount(`
    <w-navigation-drawer id="drawer" elevation="4">Links</w-navigation-drawer>
    <w-bottom-navigation id="bar" elevation="2" density="compact">Links</w-bottom-navigation>
  `);

  await expect(page.locator('#drawer > .w-navigation-drawer')).toHaveClass(/\belevation-4\b/);
  await expect(page.locator('#bar > .w-bottom-navigation')).toHaveClass(/\belevation-2\b/);
  await expect(page.locator('#bar > .w-bottom-navigation')).toHaveClass(/w-bottom-navigation--compact/);
});

// A comment opened on a second line would swallow our own text, and the `*/`
// in the next value would end it in the middle of that value.
for (const { tag, styled, size } of [
  { tag: 'w-navigation-drawer', styled: '.w-navigation-drawer', size: 'width' },
  { tag: 'w-app-bar', styled: '.w-app-bar', size: 'height' },
]) {
  test(`${tag} ${size} cannot open a comment that image closes`, async ({ mount, page }) => {
    await mount(`<${tag} id="host">Links</${tag}>`);

    for (const lineBreak of ['\n', '\r', '\f']) {
      await apply(page, { styled }, size, `1px${lineBreak}/*`);
      const found = await apply(page, { styled }, 'image', '*/;position:fixed;--y:');
      expect(found.declarations, JSON.stringify(lineBreak)).not.toContain('position');
    }
  });
}

const INJECTION = '#fff; position: fixed';
const REMOTE = 'url(https://example.invalid/x)';
const DAY = '2026-06-10';
const PICKER = 'year="2026" month="6"';
const INPUT = 'menu value="2026-06-01"';
const TABLE = `headers='[{"title":"A","key":"a","width":"${INJECTION}"}]' items='[{"a":1}]'`;

const DATA_PLACES = [
  ['w-color-input swatches', `<w-color-input show-swatches swatches='["${INJECTION}"]'></w-color-input>`, '.w-color-swatch'],
  ['w-color-input value', `<w-color-input value="${INJECTION}" pip-variant="dot" color-pip></w-color-input>`, '.w-color-input-pip'],
  ['w-color-input icon-color', `<w-color-input icon-color="x); position: fixed; --y: ("></w-color-input>`, '.w-color-input'],
  ['w-data-table column width', `<w-data-table ${TABLE}></w-data-table>`, 'th'],
  ['w-data-table height', `<w-data-table headers="A" items="1" height="${INJECTION}"></w-data-table>`, '.w-table-wrap'],
  ['w-data-table-virtual height', `<w-data-table-virtual headers="A" items="1" height="${INJECTION}"></w-data-table-virtual>`, '[data-virtual-scroll]'],
  ['w-date-picker event-color', `<w-date-picker ${PICKER} events='["${DAY}"]' event-color="${INJECTION}"></w-date-picker>`, '.w-date-picker-event'],
  ['w-date-picker event colors', `<w-date-picker ${PICKER} events='{"${DAY}":["${INJECTION}"]}'></w-date-picker>`, '.w-date-picker-event'],
  ['w-date-picker sizes', `<w-date-picker ${PICKER} header-color="${INJECTION}" control-height="${INJECTION}" landscape-header-width="${INJECTION}"></w-date-picker>`, '.w-date-picker'],
  ['w-calendar event colors', `<w-calendar value="${DAY}" events='[{"name":"a","start":"${DAY}","color":"${INJECTION}","textColor":"${INJECTION}"}]'></w-calendar>`, '.w-calendar-event'],
  ['w-date-input event colors', `<w-date-input ${INPUT} events='{"${DAY}":["${INJECTION}","${REMOTE}"]}'></w-date-input>`, '.w-date-input-event'],
  ['w-date-input colors and sizes', `<w-date-input icon-color="${INJECTION}" header-color="${REMOTE}" control-height="${INJECTION}" landscape-header-width="${INJECTION}"></w-date-input>`, '.w-date-input'],
];

for (const [name, html, styled] of DATA_PLACES) {
  test(`${name} cannot add a style declaration or load a resource`, async ({ mount, page }) => {
    await mount(`<div id="host">${html}</div>`);
    await expect(page.locator(`#host ${styled}`).first()).toBeAttached();

    const styles = await page.locator('#host [style]').evaluateAll((elements) => elements.map((element) => ({
      position: element.style.position,
      text: element.getAttribute('style'),
    })));

    expect(styles.filter((style) => style.position === 'fixed' || style.text.includes('url('))).toEqual([]);
  });
}

test('a normal CSS expression is still accepted where a value is checked', async ({ mount, page }) => {
  await mount(`<w-data-table height="calc(100vh - 4rem)" headers='[{"title":"A","key":"a","width":"min(12rem, 40%)"}]' items='[{"a":1}]'></w-data-table><w-color-input show-swatches swatches='["rgb(0 0 0 / 50%)","var(--w-primary, #000)"]'></w-color-input>`);

  await expect(page.locator('.w-table-wrap')).toHaveAttribute('style', 'max-height:calc(100vh - 4rem)');
  await expect(page.locator('th').first()).toHaveAttribute('style', /width:min\(12rem, 40%\);/);
  await expect(page.locator('.w-color-swatch').nth(0)).toHaveAttribute('style', '--w-color:rgb(0 0 0 / 50%)');
  await expect(page.locator('.w-color-swatch').nth(1)).toHaveAttribute('style', '--w-color:var(--w-primary, #000)');
});
