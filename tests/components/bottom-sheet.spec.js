import { expect, readEvents, recordEvents, test } from '../setup/component-test.js';

async function recordBounce(content) {
  await content.evaluate((element) => {
    new MutationObserver(() => {
      if (element.classList.contains('w-overlay-content--bounce')) element.dataset.bounced = 'true';
    }).observe(element, { attributeFilter: ['class'] });
  });
}

test('w-bottom-sheet renders a scrimmed dialog surface and tracks open', async ({ mount, page }) => {
  await mount('<w-bottom-sheet id="sheet" open>Sheet body</w-bottom-sheet>');

  const overlay = page.locator('#sheet .w-overlay');
  const sheet = page.locator('#sheet .w-bottom-sheet');

  await expect(overlay).toHaveClass(/w-bottom-sheet-overlay/);
  await expect(overlay).toHaveClass(/open/);
  await expect(overlay).not.toHaveAttribute('hidden', '');
  await expect(page.locator('#sheet .w-overlay-scrim')).toHaveCount(1);
  await expect(sheet).toHaveClass(/open/);
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet).toHaveAttribute('aria-modal', 'true');
  await expect(sheet).toHaveText('Sheet body');
  // No activator slot means no implicit trigger button.
  await expect(page.locator('#sheet .w-overlay-activator')).toHaveCount(0);

  await page.locator('#sheet').evaluate((el) => el.removeAttribute('open'));
  await expect(overlay).toHaveAttribute('hidden', '');
  await expect(sheet).not.toHaveClass(/open/);
});

test('w-bottom-sheet inset, fullscreen and scrollable reshape the sheet', async ({ mount, page }) => {
  await mount(`
    <w-bottom-sheet id="plain" open>Plain</w-bottom-sheet>
    <w-bottom-sheet id="inset" inset open>Inset</w-bottom-sheet>
    <w-bottom-sheet id="full" fullscreen open>Full</w-bottom-sheet>
    <w-bottom-sheet id="scroll" scrollable open>Scroll</w-bottom-sheet>
  `);

  await expect(page.locator('#plain .w-bottom-sheet')).toHaveCSS('max-width', '720px');
  await expect(page.locator('#inset .w-bottom-sheet')).toHaveClass(/w-bottom-sheet--inset/);
  await expect(page.locator('#inset .w-bottom-sheet')).toHaveCSS('max-width', '70%');
  // 70% of the 1280px viewport, instead of the default 720px cap.
  expect((await page.locator('#inset .w-bottom-sheet').boundingBox()).width).toBe(896);
  await expect(page.locator('#full .w-bottom-sheet')).toHaveCSS('height', '720px');
  await expect(page.locator('#full .w-bottom-sheet')).toHaveCSS('border-radius', '0px');
  await expect(page.locator('#scroll .w-bottom-sheet')).toHaveCSS('overflow-y', 'auto');
});

test('w-bottom-sheet opens from its activator, closes on Escape, and returns focus', async ({ mount, page }) => {
  await mount(`
    <w-bottom-sheet id="sheet">
      <button slot="activator" id="trigger">Open sheet</button>
      <button id="inside">Confirm</button>
    </w-bottom-sheet>
  `);
  await recordEvents(page, '#sheet', ['toggle', 'close']);

  await page.locator('#trigger').click();
  await expect(page.locator('#sheet')).toHaveAttribute('open', '');
  await expect(page.locator('#sheet .w-overlay-activator')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#inside')).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet')).not.toHaveAttribute('open', '');
  await expect(page.locator('#trigger')).toBeFocused();
  expect((await readEvents(page, '#sheet')).map((event) => event.type)).toEqual(['toggle', 'toggle', 'close']);
});

test('w-bottom-sheet persistent keeps the sheet open on Escape and scrim clicks', async ({ mount, page }) => {
  await mount('<w-bottom-sheet id="sheet" persistent open>Body</w-bottom-sheet>');
  const content = page.locator('#sheet .w-bottom-sheet');
  await recordBounce(content);

  await page.locator('#sheet .w-overlay').evaluate((overlay) => {
    overlay.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await expect(page.locator('#sheet')).toHaveAttribute('open', '');
  await expect(content).toHaveAttribute('data-bounced', 'true');

  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet')).toHaveAttribute('open', '');
});

test('w-bottom-sheet no-click-animation drops the persistent bounce', async ({ mount, page }) => {
  await mount('<w-bottom-sheet id="sheet" persistent no-click-animation open>Body</w-bottom-sheet>');
  const content = page.locator('#sheet .w-bottom-sheet');
  await recordBounce(content);

  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet')).toHaveAttribute('open', '');
  await expect(content).not.toHaveAttribute('data-bounced', 'true');
});

test('w-bottom-sheet closes from a scrim click when it is not persistent', async ({ mount, page }) => {
  await mount('<w-bottom-sheet id="sheet" open>Body</w-bottom-sheet>');

  await page.locator('#sheet .w-overlay-scrim').click();
  await expect(page.locator('#sheet')).not.toHaveAttribute('open', '');
});

test('w-bottom-sheet forwards scrim, opacity, z-index and content-class', async ({ mount, page }) => {
  await mount(`
    <w-bottom-sheet id="styled" scrim="primary" opacity="0.4" z-index="1200" content-class="promo" open>Body</w-bottom-sheet>
    <w-bottom-sheet id="bare" scrim="false" open>Body</w-bottom-sheet>
  `);

  const overlay = page.locator('#styled .w-overlay');
  await expect(overlay).toHaveCSS('--w-overlay-opacity', '40%');
  await expect(overlay).toHaveCSS('z-index', '1200');
  expect(await overlay.getAttribute('style')).toContain('--w-overlay-scrim: var(--w-primary');
  await expect(page.locator('#styled .w-bottom-sheet')).toHaveClass(/promo/);

  await expect(page.locator('#bare .w-overlay-scrim')).toHaveCount(0);
  await expect(page.locator('#bare .w-overlay')).not.toHaveClass(/w-overlay--scrim/);
});

test('w-bottom-sheet absolute and contained pin the sheet to its ancestor', async ({ mount, page }) => {
  await mount(`
    <div style="position:relative;height:200px">
      <w-bottom-sheet id="abs" absolute open>Absolute</w-bottom-sheet>
    </div>
    <div style="position:relative;height:200px">
      <w-bottom-sheet id="held" contained open>Contained</w-bottom-sheet>
    </div>
  `);

  await expect(page.locator('#abs .w-overlay')).toHaveCSS('position', 'absolute');
  await expect(page.locator('#abs .w-bottom-sheet')).toHaveCSS('position', 'absolute');
  await expect(page.locator('#held .w-bottom-sheet')).toHaveCSS('position', 'absolute');
  await expect(page.locator('#held .w-bottom-sheet')).toHaveAttribute('aria-modal', 'false');
});

test('w-bottom-sheet applies a named transition and can opt out', async ({ mount, page }) => {
  await mount(`
    <w-bottom-sheet id="faded" transition="fade" open>Body</w-bottom-sheet>
    <w-bottom-sheet id="still" transition="none" open>Body</w-bottom-sheet>
  `);

  await expect(page.locator('#faded .w-overlay')).toHaveClass(/w-overlay--transition-fade/);
  await expect(page.locator('#still .w-overlay')).toHaveClass(/w-overlay--no-transition/);
  await expect(page.locator('#still .w-bottom-sheet')).toHaveCSS('transition-duration', '0s');
});

test('w-bottom-sheet pins itself to a target with origin and offset', async ({ mount, page }) => {
  await mount(`
    <div id="anchor" style="position:fixed;left:200px;top:120px;width:60px;height:20px"></div>
    <w-bottom-sheet id="sheet" target="#anchor" origin="top" offset="8" open>Body</w-bottom-sheet>
  `);

  await expect(page.locator('#sheet .w-overlay')).toHaveClass(/w-overlay--connected/);
  await expect(page.locator('#sheet .w-bottom-sheet')).toHaveCSS('position', 'absolute');
  await expect(page.locator('#sheet .w-bottom-sheet')).toHaveCSS('left', '230px');
  await expect(page.locator('#sheet .w-bottom-sheet')).toHaveCSS('top', '128px');
});

test('w-bottom-sheet close-on-content-click and close-on-back dismiss the sheet', async ({ mount, page }) => {
  await mount('<w-bottom-sheet id="sheet" close-on-content-click close-on-back><button slot="activator" id="trigger">Open</button><span id="body">Body</span></w-bottom-sheet>');

  await page.locator('#trigger').click();
  await expect(page.locator('#sheet')).toHaveAttribute('open', '');

  await page.evaluate(() => history.back());
  await expect(page.locator('#sheet')).not.toHaveAttribute('open', '');

  await page.locator('#trigger').click();
  await page.locator('#body').dispatchEvent('click');
  await expect(page.locator('#sheet')).not.toHaveAttribute('open', '');
});

test('w-bottom-sheet opens on hover after a delay and traps Tab inside the sheet', async ({ mount, page }) => {
  await mount(`
    <w-bottom-sheet id="sheet" open-on-hover open-delay="300" open-on-click="false">
      <button slot="activator" id="trigger">Hover</button>
      <button id="first">First</button>
      <button id="last">Last</button>
    </w-bottom-sheet>
  `);

  await page.locator('#trigger').click();
  await expect(page.locator('#sheet')).not.toHaveAttribute('open', '');

  await page.locator('#sheet .w-overlay-activator').dispatchEvent('mouseenter');
  await expect(page.locator('#sheet')).toHaveAttribute('open', '');

  await page.locator('#last').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#first')).toBeFocused();
});

test('w-bottom-sheet disabled ignores activation', async ({ mount, page }) => {
  await mount('<w-bottom-sheet id="sheet" disabled><button slot="activator" id="trigger">Open</button>Body</w-bottom-sheet>');

  await page.locator('#sheet').evaluate((el) => el.show());
  await expect(page.locator('#sheet')).not.toHaveAttribute('open', '');
  await expect(page.locator('#sheet .w-overlay-activator')).toHaveAttribute('tabindex', '-1');
});

test('w-bottom-sheet returns focus to its re-rendered activator', async ({ mount, page }) => {
  await mount(`
    <w-bottom-sheet id="sheet">
      <span slot="activator">Open sheet</span>
      <button id="inside">Confirm</button>
    </w-bottom-sheet>
  `);

  await page.locator('#sheet .w-overlay-activator').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#inside')).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet')).not.toHaveAttribute('open', '');
  await expect(page.locator('#sheet .w-overlay-activator')).toBeFocused();
});

test('w-bottom-sheet opened through the open attribute moves focus in and back out', async ({ mount, page }) => {
  await mount(`
    <button id="opener">Menu</button>
    <button id="elsewhere">Elsewhere</button>
    <w-bottom-sheet id="sheet"><button id="inside">Confirm</button></w-bottom-sheet>
  `);
  const openFromButton = () => page.locator('#opener').evaluate((button) => {
    button.focus();
    document.querySelector('#sheet').setAttribute('open', '');
  });

  await openFromButton();
  await expect(page.locator('#inside')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#opener')).toBeFocused();

  await openFromButton();
  await expect(page.locator('#inside')).toBeFocused();
  await page.locator('#sheet').evaluate((sheet) => sheet.removeAttribute('open'));
  await expect(page.locator('#opener')).toBeFocused();

  // Focus the app moved elsewhere is left alone.
  await openFromButton();
  await page.locator('#elsewhere').focus();
  await page.locator('#sheet').evaluate((sheet) => sheet.removeAttribute('open'));
  await expect(page.locator('#elsewhere')).toBeFocused();

  await openFromButton();
  await expect(page.locator('#inside')).toBeFocused();
  await page.locator('#sheet').evaluate((sheet) => sheet.remove());
  await expect(page.locator('#opener')).toBeFocused();
});

test('w-bottom-sheet inserted with open returns focus to the control that inserted it', async ({ mount, page }) => {
  await mount('<button id="opener">Open</button>');
  await page.locator('#opener').evaluate((button) => {
    button.addEventListener('click', () => {
      button.insertAdjacentHTML('afterend', '<w-bottom-sheet id="sheet" open><button id="inside">Inside</button></w-bottom-sheet>');
    });
  });

  await page.locator('#opener').click();
  await expect(page.locator('#inside')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#opener')).toBeFocused();
});

test('w-bottom-sheet first focus prefers autofocus and return-focus names the way back', async ({ mount, page }) => {
  await mount(`
    <button id="opener">Open</button>
    <button id="row-action">Row action</button>
    <w-bottom-sheet id="sheet" return-focus="row-action">
      <button id="first">First</button>
      <w-text-field id="name" label="Name" autofocus></w-text-field>
    </w-bottom-sheet>
  `);

  await page.locator('#opener').evaluate((button) => {
    button.focus();
    document.querySelector('#sheet').setAttribute('open', '');
  });
  await expect(page.locator('#name input')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#row-action')).toBeFocused();
});

test('w-bottom-sheet moves focus next to the opener when the opener is gone on close', async ({ mount, page }) => {
  await mount(`
    <button id="far">Far</button>
    <ul><li id="row"><button id="delete">Delete</button><span style="visibility: hidden"><button>Not shown</button></span><button id="edit">Edit</button></li></ul>
    <w-bottom-sheet id="sheet"><button id="inside">Confirm</button></w-bottom-sheet>
  `);

  await page.locator('#delete').evaluate((button) => {
    button.focus();
    document.querySelector('#sheet').setAttribute('open', '');
  });
  await expect(page.locator('#inside')).toBeFocused();
  await page.locator('#delete').evaluate((button) => button.remove());
  await page.keyboard.press('Escape');

  await expect(page.locator('#edit')).toBeFocused();
});

test('w-bottom-sheet focuses the new copy of an opener the app re-created', async ({ mount, page }) => {
  await mount(`
    <button id="far">Far</button>
    <div id="toolbar"><button id="open">Open</button></div>
    <w-bottom-sheet id="sheet"><button id="inside">Confirm</button></w-bottom-sheet>
  `);

  await page.locator('#open').evaluate((button) => {
    button.focus();
    document.querySelector('#sheet').setAttribute('open', '');
  });
  await expect(page.locator('#inside')).toBeFocused();
  await page.locator('#toolbar').evaluate((toolbar) => {
    toolbar.innerHTML = '<button id="open">Open</button>';
  });
  await page.keyboard.press('Escape');

  await expect(page.locator('#open')).toBeFocused();
});
