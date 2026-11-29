import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../setup/component-test.js';

const projectRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

test.skip(({ duvayOs }) => Boolean(duvayOs), 'the SDK runtime does not depend on the skin');

const probeSource = `
import { WElement, WIcons } from '/sdk/runtime.js';

class AcmeProbe extends WElement {
  _template() {
    return '<p class="acme-probe">' + WIcons.resolve('probe:star') + '</p>';
  }
}

customElements.define('acme-probe', AcmeProbe);
`;

let bundle = '';

test.beforeAll(() => {
  bundle = execFileSync('bun', ['build', join(projectRoot, 'src', 'duvay-wc.js'), '--format=esm'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
});

async function openPage(page, componentServer, scripts) {
  await page.route('**/__sdk__/bundle.js', (route) => route.fulfill({ contentType: 'text/javascript', body: bundle }));
  await page.route('**/__sdk__/acme-probe.js', (route) => route.fulfill({ contentType: 'text/javascript', body: probeSource }));
  await page.route('**/__sdk__/page.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>sdk</title></head>
      <body><main id="root"></main>${scripts.map((src) => `<script type="module" src="${src}"></script>`).join('')}</body></html>`,
  }));
  await page.goto(componentServer.url('/__sdk__/page.html'));
  await page.waitForFunction(() => customElements.get('acme-probe') && customElements.get('w-btn'));
  await page.evaluate(() => {
    window.WIcons.set('probe', { type: 'class', prefix: 'probe' });
    document.querySelector('#root').innerHTML = '<acme-probe></acme-probe><w-btn>Save</w-btn>';
  });
  await expect(page.locator('w-btn button')).toHaveText('Save');
}

async function readSharing(page) {
  return page.evaluate(() => {
    const base = window.WElement;
    return {
      probeUsesTheSharedBase: Object.getPrototypeOf(customElements.get('acme-probe')) === base,
      coreUsesTheSharedBase: Object.getPrototypeOf(customElements.get('w-btn')) === base,
    };
  });
}

const bothShareOneBase = { probeUsesTheSharedBase: true, coreUsesTheSharedBase: true };

test('the core bundle then a custom component share one base class and one icon set', async ({ page, componentServer }) => {
  await openPage(page, componentServer, ['/__sdk__/bundle.js', '/__sdk__/acme-probe.js']);
  expect(await readSharing(page)).toEqual(bothShareOneBase);
  await expect(page.locator('acme-probe .w-icon.probe.star')).toHaveCount(1);
});

test('a custom component loaded before the core bundle still shares one base class', async ({ page, componentServer }) => {
  await openPage(page, componentServer, ['/__sdk__/acme-probe.js', '/__sdk__/bundle.js']);
  expect(await readSharing(page)).toEqual(bothShareOneBase);
  await expect(page.locator('acme-probe .w-icon.probe.star')).toHaveCount(1);
});

test('plain module script tags with the source barrel need no build step', async ({ page, componentServer }) => {
  await openPage(page, componentServer, ['/src/duvay-wc.js', '/__sdk__/acme-probe.js']);
  expect(await readSharing(page)).toEqual(bothShareOneBase);
  await expect(page.locator('acme-probe .w-icon.probe.star')).toHaveCount(1);
});

test('the runtime alone registers no element', async ({ page, componentServer }) => {
  await page.route('**/__sdk__/runtime-only.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>sdk</title></head><body>
      <script>window.__defined = []; const original = customElements.define.bind(customElements);
      customElements.define = (name, ...rest) => { window.__defined.push(name); return original(name, ...rest); };</script>
      <script type="module">import * as runtime from '/sdk/runtime.js'; window.__exports = Object.keys(runtime);</script>
      </body></html>`,
  }));
  await page.goto(componentServer.url('/__sdk__/runtime-only.html'));
  await page.waitForFunction(() => window.__exports);
  expect(await page.evaluate(() => window.__defined)).toEqual([]);
  const names = await page.evaluate(() => window.__exports);
  expect(names).toEqual(expect.arrayContaining(['WElement', 'WIcons', 'wSafeUrl', 'wSafeImageUrl', 'wSetValue']));
  expect(names).not.toContain('WTransition');
});
