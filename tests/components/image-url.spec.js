import { expect, test } from '../setup/component-test.js';

const CASES = [
  {
    name: 'w-toolbar image',
    html: '<w-toolbar id="host">Title</w-toolbar>',
    attribute: 'image',
    styled: '.w-toolbar',
    property: '--w-toolbar-image',
  },
  {
    name: 'w-navigation-drawer image',
    html: '<w-navigation-drawer id="host" permanent>Links</w-navigation-drawer>',
    attribute: 'image',
    styled: '.w-navigation-drawer',
    property: '--w-drawer-image',
  },
  {
    name: 'w-carousel-item lazy-src',
    html: '<w-carousel-item id="host" alt=""></w-carousel-item>',
    attribute: 'lazy-src',
    styled: '.w-carousel-item__placeholder',
    property: 'background-image',
  },
  {
    name: 'w-img lazy-src',
    html: '<w-img id="host" alt=""></w-img>',
    attribute: 'lazy-src',
    styled: '.w-img__placeholder',
    property: 'background-image',
  },
];

// Each one tries to close the url() in a different way and add a declaration.
const HOSTILE = [
  'x); position: fixed; --y: (',
  "x'); position: fixed; --y: ('",
  'x"); position: fixed; --y: ("',
  'x\\"); position: fixed; --y: (',
  'x\n"); position: fixed; --y: (',
  '"><img id="injected">',
];

for (const { name, html, attribute, styled, property } of CASES) {
  test(`${name} cannot add a style declaration or markup`, async ({ mount, page }) => {
    await mount(html);

    for (const value of HOSTILE) {
      const found = await page.locator('#host').evaluate((host, [attr, selector, hostile]) => {
        host.setAttribute(attr, hostile);
        const element = /** @type {HTMLElement} */ (host.querySelector(selector));
        return {
          injected: document.querySelectorAll('#injected').length,
          declarations: Array.from(element.style),
        };
      }, [attribute, styled, value]);
      expect(found, JSON.stringify(value)).toEqual({ injected: 0, declarations: [property] });
    }
  });

  test(`${name} still shows a normal or unusual image address`, async ({ mount, page }) => {
    await mount(html);
    const host = page.locator('#host');
    const element = host.locator(styled).first();

    await host.evaluate((node, attr) => node.setAttribute(attr, '/images/photo.jpg?w=40&h=20'), attribute);
    await expect(element).toHaveCSS(property, /^url\(.*\/images\/photo\.jpg\?w=40&h=20"?\)$/);

    await host.evaluate((node, attr) => node.setAttribute(attr, '/a picture (1).jpg'), attribute);
    await expect(element).toHaveCSS(property, /^url\(".*\/a(%20| )picture(%20| )\(1\)\.jpg"\)$/);
  });
}
