import { expect, test } from '../setup/component-test.js';

/* A menu item that opens a dialog, as Mesail's account menus do (web-admin
 * People screen). The app draws the dialog already open, inside the item's own
 * click handler, and removes it again when it closes. The menu closes right
 * after, so the item the dialog saw as the focused control is gone. When the
 * dialog closes, focus must go back to the button that opened the menu. */

const PAGE = `<button id="before">Before</button>
  <w-icon-btn id="person-menu" icon="more" aria-label="Actions for Ana" aria-haspopup="menu"></w-icon-btn>
  <w-menu id="menu" location="bottom-end" activator="person-menu">
    <div role="group" aria-label="Account">
      <button type="button" class="w-menu-item" role="menuitem" id="reset" aria-haspopup="dialog">Reset password</button>
      <button type="button" class="w-menu-item" role="menuitem" id="rename" aria-haspopup="dialog">Change name</button>
    </div>
  </w-menu>
  <div id="dialogs"></div>
  <button id="after">After</button>`;

async function wireItems(page, { removeOnClose }) {
  await page.evaluate((remove) => {
    const host = document.getElementById('dialogs');
    for (const item of document.querySelectorAll('.w-menu-item')) {
      item.addEventListener('click', () => {
        host.innerHTML = `<w-dialog id="account-dialog" open heading="${item.textContent}"><p>Are you sure?</p><button id="inside" type="button" w-dialog-close>Cancel</button></w-dialog>`;
        if (remove) host.firstElementChild.addEventListener('close', () => host.replaceChildren());
      });
    }
  }, removeOnClose);
}

async function openMenuWithKeyboard(page) {
  await page.locator('#person-menu button').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#menu')).toHaveAttribute('open', '');
}

async function expectFocusOnMenuButton(page) {
  await expect(page.locator('#person-menu button')).toBeFocused();
}

for (const removeOnClose of [false, true]) {
  const when = removeOnClose ? 'the app removes the dialog when it closes' : 'the dialog stays in the page';

  test(`a dialog opened by a menu item returns focus to the menu button on Escape (${when})`, async ({ mount, page }) => {
    await mount(PAGE);
    await wireItems(page, { removeOnClose });

    await openMenuWithKeyboard(page);
    await page.locator('#reset').click();
    await expect(page.locator('#account-dialog')).toHaveAttribute('open', '');
    await expect(page.locator('#menu')).not.toHaveAttribute('open', '');

    await page.keyboard.press('Escape');
    await expect(page.locator('#account-dialog[open]')).toHaveCount(0);
    await expectFocusOnMenuButton(page);
  });

  test(`a dialog opened by a menu item returns focus to the menu button on its close button (${when})`, async ({ mount, page }) => {
    await mount(PAGE);
    await wireItems(page, { removeOnClose });

    await openMenuWithKeyboard(page);
    await page.locator('#rename').click();
    await expect(page.locator('#account-dialog')).toHaveAttribute('open', '');

    await page.locator('#inside').click();
    await expect(page.locator('#account-dialog[open]')).toHaveCount(0);
    await expectFocusOnMenuButton(page);
  });
}

test('a dialog opened by a menu item with the keyboard returns focus to the menu button', async ({ mount, page }) => {
  await mount(PAGE);
  await wireItems(page, { removeOnClose: true });

  await openMenuWithKeyboard(page);
  await expect(page.locator('#reset')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#account-dialog')).toHaveAttribute('open', '');

  await page.keyboard.press('Escape');
  await expect(page.locator('#account-dialog')).toHaveCount(0);
  await expectFocusOnMenuButton(page);
});

test('a dialog that names its own return-focus keeps it, even when it opened from a menu item', async ({ mount, page }) => {
  await mount(PAGE);
  await page.evaluate(() => {
    document.getElementById('reset').addEventListener('click', () => {
      document.getElementById('dialogs').innerHTML = '<w-dialog id="account-dialog" open heading="Reset" return-focus="after"><p>Are you sure?</p></w-dialog>';
    });
  });

  await openMenuWithKeyboard(page);
  await page.locator('#reset').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#after')).toBeFocused();
});

const MENUS = [
  { name: 'w-dropdown-menu', trigger: '#menu .w-dropdown-menu-trigger', markup: '<w-dropdown-menu id="menu" label="Actions"><button role="menuitem" id="item">Rename</button></w-dropdown-menu>' },
  { name: 'w-menubar-item', trigger: '#menu .w-menubar-trigger', markup: '<w-menubar><w-menubar-item id="menu" label="File"><button role="menuitem" id="item">Rename</button></w-menubar-item></w-menubar>' },
];

for (const menu of MENUS) {
  test(`${menu.name}: focus goes to the menu button for an item of the closed menu`, async ({ mount, page }) => {
    await mount(menu.markup);

    const picked = await page.evaluate(async () => {
      const { WFocusTarget } = await import('/src/components/focus-target.js');
      return WFocusTarget.of(document.getElementById('item'))?.className ?? null;
    });
    expect(picked).toContain(menu.trigger.split('.').pop());

    await page.evaluate(async () => {
      const { WFocusTarget } = await import('/src/components/focus-target.js');
      WFocusTarget.focus(document.getElementById('item'));
    });
    await expect(page.locator(menu.trigger)).toBeFocused();
  });
}

test('an item of an open menu keeps focus: the menu button is only a fallback', async ({ mount, page }) => {
  await mount(PAGE);
  await openMenuWithKeyboard(page);

  const picked = await page.evaluate(async () => {
    const { WFocusTarget } = await import('/src/components/focus-target.js');
    return WFocusTarget.of(document.getElementById('reset'))?.id ?? null;
  });
  expect(picked).toBe('reset');
});
