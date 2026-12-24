import { expect, test } from '../setup/component-test.js';

// `border` is an attribute of every element. A component that draws the border
// on its own box must not get a second one around the element (`w-border`).

const boxes = [
  ['w-list', '<w-list border rounded><w-list-item title="One"></w-list-item></w-list>', '.w-list'],
  ['w-app-bar', '<w-app-bar border title="Bar"></w-app-bar>', '.w-app-bar'],
  ['w-card', '<w-card border title="Card">Body</w-card>', '.w-card'],
  ['w-sheet', '<w-sheet border>Sheet</w-sheet>', '.w-card'],
  ['w-chip', '<w-chip border>Chip</w-chip>', '.w-chip'],
  ['w-avatar', '<w-avatar border text="AB"></w-avatar>', '.w-avatar'],
  ['w-alert', '<w-alert border text="Note"></w-alert>', '.w-alert'],
  ['w-footer', '<w-footer border>Foot</w-footer>', '.w-footer'],
  ['w-list-item', '<w-list-item border title="Item"></w-list-item>', '.w-list-item'],
  ['w-pagination', '<w-pagination border length="3"></w-pagination>', '.w-page-item'],
  ['w-navigation-drawer', '<w-navigation-drawer border open permanent>Drawer</w-navigation-drawer>', '.w-navigation-drawer'],
  ['w-navigation-drawer', '<w-navigation-drawer border open permanent location="right">Drawer</w-navigation-drawer>', '.w-navigation-drawer'],
  ['w-table', '<w-table border><table><tbody><tr><td>a</td></tr></tbody></table></w-table>', '.w-table-wrap'],
];

function borderWidths(element) {
  const style = getComputedStyle(element);
  return ['Top', 'Right', 'Bottom', 'Left'].map((side) => (style[`border${side}Style`] === 'none' ? 0 : parseFloat(style[`border${side}Width`])));
}

for (const [tag, html, box] of boxes) {
  test(`${tag} with border draws it once, on its own box: ${html.split('>')[0]}>`, async ({ mount, page }) => {
    await mount(html);
    const host = page.locator(`#root > ${tag}`);

    await expect(host).not.toHaveClass(/\bw-border\b/);
    expect(await host.evaluate(borderWidths)).toEqual([0, 0, 0, 0]);
    for (const width of await host.locator(box).first().evaluate(borderWidths)) expect(width).toBeGreaterThan(0);
  });
}

test('an element with no border of its own still gets w-border', async ({ mount, page }) => {
  await mount('<w-row border><w-col>a</w-col></w-row>');

  await expect(page.locator('#root > w-row')).toHaveClass(/\bw-border\b/);
});

// Components whose border belongs to the control inside them.
const controls = [
  ['w-btn', '<w-btn border>Save</w-btn>', '.w-btn'],
  ['w-icon-btn', '<w-icon-btn border icon="+" aria-label="Add"></w-icon-btn>', '.w-btn'],
  ['w-text-field', '<w-text-field border label="Name"></w-text-field>', '.w-text-field-control'],
  ['w-text-field', '<w-text-field border variant="plain" label="Name"></w-text-field>', '.w-text-field-control'],
  ['w-textarea', '<w-textarea border label="Note"></w-textarea>', '.w-text-field-control'],
  ['w-input', '<w-input border label="Name"></w-input>', 'input'],
  ['w-number-input', '<w-number-input border label="Count"></w-number-input>', '.w-number-input-field'],
  ['w-select', '<w-select border label="Pick" items="a,b"></w-select>', '.w-select-wrap > :first-child'],
  ['w-autocomplete', '<w-autocomplete border label="Pick" items="a,b"></w-autocomplete>', '.w-autocomplete-wrap'],
  ['w-combobox', '<w-combobox border label="Pick" items="a,b"></w-combobox>', '.w-autocomplete-wrap'],
  ['w-date-input', '<w-date-input border label="Day"></w-date-input>', 'input.w-date-input-field'],
  ['w-file-input', '<w-file-input border label="File"></w-file-input>', '.w-file-input-label'],
  ['w-file-input', '<w-file-input border chips label="Files"></w-file-input>', '.w-file-input--field'],
  ['w-color-input', '<w-color-input border label="Color"></w-color-input>', '.w-color-input-control .w-input'],
  ['w-otp', '<w-otp border length="4"></w-otp>', '.w-otp input'],
  ['w-otp', '<w-otp border variant="plain" length="4"></w-otp>', '.w-otp input'],
  ['w-otp-input', '<w-otp-input border length="4"></w-otp-input>', '.w-otp input'],
  ['w-color-input', '<w-color-input border variant="plain" label="Color"></w-color-input>', '.w-color-input-control .w-input'],
  ['w-color-input', '<w-color-input border variant="underlined" label="Color"></w-color-input>', '.w-color-input-control .w-input'],
  ['w-otp', '<w-otp border variant="underlined" length="4"></w-otp>', '.w-otp input'],
  ['w-otp', '<w-otp border variant="filled" length="4"></w-otp>', '.w-otp input'],
  ['w-avatar-group', '<w-avatar-group border><w-avatar text="AB"></w-avatar></w-avatar-group>', '.w-avatar'],
];

function visibleBorder(element) {
  const style = getComputedStyle(element);
  return style.borderBottomStyle !== 'none' && parseFloat(style.borderBottomWidth) > 0
    && !/rgba\(.*, 0\)$|transparent/.test(style.borderBottomColor);
}

for (const [tag, html, control] of controls) {
  test(`${html.split('>')[0]}> draws no box around the element`, async ({ mount, page }) => {
    await mount(html);
    const host = page.locator(`#root > ${tag}`);

    await expect(host).not.toHaveClass(/\bw-border\b/);
    expect(await host.evaluate(borderWidths)).toEqual([0, 0, 0, 0]);
    expect(await host.locator(control).first().evaluate(visibleBorder)).toBe(true);
  });
}

test('a button class inside another bordered element keeps its own border', async ({ mount, page }) => {
  await mount('<div border><button class="w-btn" type="button">Plain</button></div>');

  await expect(page.locator('#root button')).toHaveCSS('border-bottom-color', 'rgba(0, 0, 0, 0)');
});

// `border` adds no colour of its own where the control says something with it.
const states = [
  ['w-file-input', '<w-file-input chips label="Files"></w-file-input>', '.w-file-input--field', 'input'],
  ['w-color-input', '<w-color-input label="Color"></w-color-input>', '.w-color-input-control .w-input', '.w-color-input-control .w-input'],
  ['w-color-input', '<w-color-input label="Color"></w-color-input>', '.w-color-input-control .w-input', ''],
  ['w-color-input', '<w-color-input error error-messages="Pick one" label="Color"></w-color-input>', '.w-color-input-control .w-input', ''],
  ['w-otp', '<w-otp length="4"></w-otp>', '.w-otp input', '.w-otp input'],
  ['w-otp', '<w-otp error length="4"></w-otp>', '.w-otp input', ''],
];

for (const [tag, html, control, focused] of states) {
  test(`border leaves the colour as it was: ${html.split('>')[0]}>${focused ? ' with focus' : ''}`, async ({ mount, page }) => {
    await mount(`${html}${html.replace(`<${tag} `, `<${tag} border `)}`);
    const colour = async (host) => {
      if (focused) await host.locator(focused).first().focus();
      const box = host.locator(control).first();
      await box.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
      return box.evaluate((element) => getComputedStyle(element).borderBottomColor);
    };

    const without = await colour(page.locator(`#root > ${tag}`).first());

    expect(await colour(page.locator(`#root > ${tag}`).last())).toBe(without);
  });
}
