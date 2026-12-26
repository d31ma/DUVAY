import { expect, test } from '../setup/component-test.js';

// <w-highlight> has a `matches` property (its ranges), which hides
// Element.matches(). DuVay code that asks any element whether it matches a
// selector must still work when that element is a <w-highlight>.

/** @param {import('@playwright/test').Page} page */
function pageErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test('w-tooltip accepts a w-highlight as its activator', async ({ mount, page }) => {
  const errors = pageErrors(page);
  await mount('<w-tooltip id="tip" text="Fruit"><w-highlight id="mark" text="banana" query="nan"></w-highlight></w-tooltip>');

  await expect(page.locator('#tip [role="tooltip"]')).toHaveText('Fruit');
  await expect(page.locator('#tip mark')).toHaveText('nan');
  expect(errors).toEqual([]);
});

test('w-table labels a new row added together with a w-highlight', async ({ mount, page }) => {
  const errors = pageErrors(page);
  await mount(`
    <w-table id="table" responsive="stack">
      <w-row header><w-col>Name</w-col></w-row>
      <w-row><w-col class="first">Ada</w-col></w-row>
    </w-table>
  `);
  await expect(page.locator('#table w-col.first')).toHaveAttribute('data-label', 'Name');

  await page.locator('#table').evaluate((table) => {
    const mark = document.createElement('w-highlight');
    mark.setAttribute('text', 'banana');
    table.querySelector('w-col.first').appendChild(mark);
    const row = document.createElement('w-row');
    row.innerHTML = '<w-col class="added">Grace</w-col>';
    table.querySelector('w-row:not([header])').after(row);
  });

  await expect(page.locator('#table w-col.added')).toHaveAttribute('data-label', 'Name');
  expect(errors).toEqual([]);
});

test('w-table labels its rows with a w-highlight beside them', async ({ mount, page }) => {
  const errors = pageErrors(page);
  await mount(`
    <w-table id="table" responsive="stack">
      <w-highlight text="banana"></w-highlight>
      <w-row header><w-col>Name</w-col></w-row>
      <w-row><w-col class="first">Ada</w-col></w-row>
    </w-table>
  `);

  await expect(page.locator('#table w-col.first')).toHaveAttribute('data-label', 'Name');
  expect(errors).toEqual([]);
});

test('w-dialog gives focus back to a w-highlight named by return-focus', async ({ mount, page }) => {
  const errors = pageErrors(page);
  await mount(`
    <button id="opener">Open</button>
    <w-highlight id="mark" tabindex="0" text="banana"></w-highlight>
    <w-dialog id="dialog" heading="Hi" return-focus="mark"><button id="inside">Inside</button></w-dialog>
  `);

  await page.locator('#opener').evaluate((button) => {
    button.focus();
    document.querySelector('#dialog').setAttribute('open', '');
  });
  await expect(page.locator('#inside')).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(page.locator('#mark')).toBeFocused();
  expect(errors).toEqual([]);
});

test('w-overlay gives focus back to the w-highlight that had it', async ({ mount, page }) => {
  const errors = pageErrors(page);
  await mount(`
    <w-highlight id="mark" tabindex="0" text="banana"></w-highlight>
    <w-overlay id="overlay"><button id="inside">Inside</button></w-overlay>
  `);

  await page.locator('#mark').evaluate((mark) => {
    mark.focus();
    document.querySelector('#overlay').setAttribute('open', '');
  });
  await page.locator('#inside').focus();
  await page.keyboard.press('Escape');

  await expect(page.locator('#mark')).toBeFocused();
  expect(errors).toEqual([]);
});
