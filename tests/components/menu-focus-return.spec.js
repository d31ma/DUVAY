import { expect, test } from '../setup/component-test.js';

/* Where focus goes when something that a menu item opened closes again. The
 * item is inert by then, so the menu's own button takes focus, unless the app
 * has moved focus somewhere else on its own. */

const ROW_MENU = `<button id="before">Before</button>
  <w-icon-btn id="person-menu" icon="more" aria-label="Actions for Ana" aria-haspopup="menu"></w-icon-btn>
  <w-menu id="menu" location="bottom-end" activator="person-menu">
    <div role="group" aria-label="Account">
      <button type="button" class="w-menu-item" role="menuitem" id="item" aria-haspopup="dialog">Reset password</button>
    </div>
  </w-menu>
  <div id="dialogs"></div>
  <w-command-palette id="palette" items='[{"title":"Settings","value":"settings"}]'></w-command-palette>
  <button id="after">After</button>`;

async function drawDialogOnClick(page, itemSelector) {
  await page.evaluate((selector) => {
    document.querySelector(selector).addEventListener('click', () => {
      document.getElementById('dialogs').innerHTML = '<w-dialog id="account-dialog" open heading="Reset"><p>Are you sure?</p></w-dialog>';
    });
  }, itemSelector);
}

async function showPaletteOnClick(page, itemSelector) {
  await page.evaluate((selector) => {
    document.querySelector(selector).addEventListener('click', () => document.getElementById('palette').show());
  }, itemSelector);
}

async function openRowMenuAndClickItem(page) {
  await page.locator('#person-menu button').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#menu')).toHaveAttribute('open', '');
  await page.locator('#item').click();
  await expect(page.locator('#menu')).not.toHaveAttribute('open', '');
}

test('a dialog opened by an item of a submenu returns focus to the submenu button while its parent menu stays open', async ({ mount, page }) => {
  await mount(`
    <w-menu id="menu" label="File actions" close-on-content-click="false">
      <button role="menuitem">Rename file</button>
      <w-dropdown-menu id="sub" submenu label="Share">
        <button role="menuitem" id="copy" aria-haspopup="dialog">Copy link</button>
      </w-dropdown-menu>
    </w-menu>
    <div id="dialogs"></div>
  `);
  await drawDialogOnClick(page, '#copy');

  await page.locator('#menu .w-menu-activator').focus();
  await page.keyboard.press('ArrowDown');
  await page.locator('#sub .w-dropdown-menu-trigger').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#copy')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#account-dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#menu')).toHaveAttribute('open', '');

  await page.locator('#account-dialog').evaluate((dialog) => dialog.close());
  await expect(page.locator('#account-dialog[open]')).toHaveCount(0);
  await expect(page.locator('#menu')).toHaveAttribute('open', '');
  await expect(page.locator('#sub .w-dropdown-menu-trigger')).toBeFocused();
});

test('a dialog opened by an item of a w-menu with its own button returns focus to that button', async ({ mount, page }) => {
  await mount(`
    <w-menu id="menu" label="Actions">
      <button class="w-menu-item" role="menuitem" id="item" aria-haspopup="dialog">Reset password</button>
    </w-menu>
    <div id="dialogs"></div>
  `);
  await drawDialogOnClick(page, '#item');

  await page.locator('#menu .w-menu-activator').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#item')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#account-dialog')).toHaveAttribute('open', '');

  await page.keyboard.press('Escape');
  await expect(page.locator('#account-dialog[open]')).toHaveCount(0);
  await expect(page.locator('#menu .w-menu-activator')).toBeFocused();
});

test('a command palette opened by a menu item gives focus back to the menu button when it closes', async ({ mount, page }) => {
  await mount(ROW_MENU);
  await showPaletteOnClick(page, '#item');

  await openRowMenuAndClickItem(page);
  await page.locator('#palette .w-command-input').focus();
  await page.keyboard.press('Escape');

  await expect(page.locator('#person-menu button')).toBeFocused();
});

test('an open dialog opened by a menu item, removed after the app moved focus elsewhere, leaves focus alone', async ({ mount, page }) => {
  await mount(ROW_MENU);
  await drawDialogOnClick(page, '#item');

  await openRowMenuAndClickItem(page);
  await expect(page.locator('#account-dialog')).toHaveAttribute('open', '');
  await page.waitForFunction(() => document.getElementById('account-dialog').contains(document.activeElement));
  await page.locator('#after').focus();
  await page.locator('#account-dialog').evaluate((dialog) => dialog.remove());

  await expect(page.locator('#after')).toBeFocused();
});

test('a command palette opened by a menu item leaves focus alone when the app moved it elsewhere', async ({ mount, page }) => {
  await mount(ROW_MENU);
  await showPaletteOnClick(page, '#item');

  await openRowMenuAndClickItem(page);
  await page.locator('#palette .w-command-input').focus();
  await page.locator('#after').focus();
  await page.locator('#palette').evaluate((palette) => palette.hide());

  await expect(page.locator('#after')).toBeFocused();
});

test('a command palette opened by an ordinary button leaves focus alone when the app moved it elsewhere', async ({ mount, page }) => {
  await mount(ROW_MENU);

  await page.locator('#before').focus();
  await page.locator('#palette').evaluate((palette) => palette.show());
  await page.locator('#after').focus();
  await page.locator('#palette').evaluate((palette) => palette.hide());

  await expect(page.locator('#after')).toBeFocused();
});

test('a command opened by an ordinary button leaves focus alone when the app moved it elsewhere', async ({ mount, page }) => {
  await mount(`<button id="before">Before</button>
    <w-command id="cmd" hotkey="mod+k"><w-command-item value="profile">Profile</w-command-item></w-command>
    <button id="after">After</button>`);

  await page.locator('#before').focus();
  await page.locator('#cmd').evaluate((command) => command.show());
  await page.locator('#after').focus();
  await page.locator('#cmd').evaluate((command) => command.hide());

  await expect(page.locator('#after')).toBeFocused();
});

test('a command palette closed with Escape inside it still gives focus back to its opener', async ({ mount, page }) => {
  await mount(ROW_MENU);

  await page.locator('#before').focus();
  await page.locator('#palette').evaluate((palette) => palette.show());
  await expect(page.locator('#palette .w-command-input')).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(page.locator('#before')).toBeFocused();
});

test('closing a dialog whose menu item was removed from the page raises no error and focuses nothing removed', async ({ mount, page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mount(ROW_MENU);
  await drawDialogOnClick(page, '#item');

  await openRowMenuAndClickItem(page);
  await expect(page.locator('#account-dialog')).toHaveAttribute('open', '');
  await page.evaluate(() => {
    document.getElementById('menu').remove();
    document.getElementById('person-menu').remove();
  });
  await page.locator('#account-dialog').evaluate((dialog) => dialog.close());

  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.activeElement.isConnected)).toBe(true);
});
