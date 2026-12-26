import { expect, test } from '../setup/component-test.js';

test('w-locale-provider sets lang and defaults to ltr', async ({ mount, page }) => {
  await mount('<w-locale-provider id="lp" locale="fr-FR">bonjour</w-locale-provider>');
  const box = page.locator('#lp .w-locale-provider');
  await expect(box).toHaveAttribute('lang', 'fr-FR');
  await expect(box).toHaveAttribute('dir', 'ltr');
});

test('w-locale-provider rtl flips direction and reflects fallback-locale', async ({ mount, page }) => {
  await mount('<w-locale-provider id="lp" locale="ar" fallback-locale="en" rtl><span class="inner">مرحبا</span></w-locale-provider>');
  const box = page.locator('#lp .w-locale-provider');
  await expect(box).toHaveAttribute('dir', 'rtl');
  await expect(box).toHaveAttribute('data-fallback-locale', 'en');
  // Descendants inherit RTL direction.
  await expect(page.locator('#lp .inner')).toHaveCSS('direction', 'rtl');
});

test('w-locale-provider messages resolve nested keys and replacements', async ({ mount, page }) => {
  await mount(`<w-locale-provider id="lp" locale="fr"
    messages='{"fr":{"actions":{"save":"Enregistrer {name}"}}}'>bonjour</w-locale-provider>`);
  const translated = await page.locator('#lp').evaluate((element) => (
    element.translate('actions.save', { name: 'Ada' })
  ));
  expect(translated).toBe('Enregistrer Ada');
});

test('w-locale-provider messages use fallback-locale and return unknown keys', async ({ mount, page }) => {
  await mount(`<w-locale-provider id="lp" locale="fr" fallback-locale="en"
    messages='{"en":{"actions":{"cancel":"Cancel"}}}'>bonjour</w-locale-provider>`);
  const values = await page.locator('#lp').evaluate((element) => [
    element.translate('actions.cancel'),
    element.translate('actions.missing'),
  ]);
  expect(values).toEqual(['Cancel', 'actions.missing']);
});

test('w-locale-provider translate() still works after code writes the boolean translate property', async ({ mount, page }) => {
  await mount(`<w-locale-provider id="lp" locale="fr"
    messages='{"fr":{"save":"Enregistrer"}}'><span class="inner">bonjour</span></w-locale-provider>`);
  const result = await page.locator('#lp').evaluate((element) => {
    const state = () => [element.translate('save'), element.getAttribute('translate'), element.querySelector('.inner').translate];
    element.translate = false;
    const off = state();
    element.translate = true;
    return [off, state()];
  });
  expect(result).toEqual([['Enregistrer', 'no', false], ['Enregistrer', 'yes', true]]);
});

test('w-locale-provider leaves the translate attribute to the browser', async ({ mount, page }) => {
  await mount('<w-locale-provider id="lp" translate="no"><span class="inner">DuVay</span></w-locale-provider>');
  await expect(page.locator('#lp')).toHaveAttribute('translate', 'no');
  expect(await page.locator('#lp .inner').evaluate((element) => element.translate)).toBe(false);
});

test('w-locale-provider translate() can still be replaced by another function', async ({ mount, page }) => {
  await mount('<w-locale-provider id="lp">bonjour</w-locale-provider>');
  const result = await page.locator('#lp').evaluate((element) => {
    element.translate = (path) => `own:${path}`;
    return [element.translate('save'), element.getAttribute('translate')];
  });
  expect(result).toEqual(['own:save', null]);
});
