import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '../setup/component-test.js';
import { startComponentTestServer } from '../setup/component-test-server.js';
import { createSdkApp, pinnedCommit } from '../setup/sdk-app.js';
import { repositoryRoot } from '../setup/sdk-project.js';

const duvayTests = readFileSync(join(repositoryRoot, 'tests', 'components', 'empty-state.spec.js'), 'utf8').match(/^test\(/gm).length;
const smokeTests = 1;
const slowDiskInnerTestLimit = 180000;

function allowSlowDiskPageLoads(app) {
  const settings = 'vendor/duvay/sdk/testing/playwright-settings.js';
  app.replace(settings, 'static testTimeout = 30000;', `static testTimeout = ${slowDiskInnerTestLimit};`);
  expect(app.read(settings)).toContain(`static testTimeout = ${slowDiskInnerTestLimit};`);
}

test.skip(({ duvayOs }) => Boolean(duvayOs), 'the SDK tool does not depend on the skin');

const sample = `
  <w-empty-state id="a" headline="404" title="No mail" text="Nothing here yet." action-text="Add" icon="inbox" justify="start"></w-empty-state>
  <w-empty-state id="b" title="With slot"><button slot="actions" class="w-btn">Retry</button></w-empty-state>`;

const libraryScripts = ['/vendor/duvay/src/duvay-wc.js'];

async function render(page, server, scripts) {
  await page.route('**/__sdk__/page.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en" w-theme="light"><head><meta charset="utf-8"><title>copy</title>
      <link rel="stylesheet" href="/vendor/duvay/src/duvay.css"></head>
      <body class="w-body"><main id="root" style="width: 40rem"></main>
      ${scripts.map((src) => `<script type="module" src="${src}"></script>`).join('')}</body></html>`,
  }));
  await page.goto(server.url('/__sdk__/page.html'));
  await page.waitForFunction(() => customElements.get('w-empty-state') && customElements.get('w-btn'));
  await page.evaluate((html) => {
    document.querySelector('#root').innerHTML = html;
  }, sample);
  await expect(page.locator('#a .w-empty-title')).toHaveText('No mail');
  return { html: await page.locator('#root').innerHTML(), image: await page.locator('#root').screenshot() };
}

test('a copied w-empty-state builds, passes its copied tests and check, and looks the same', async ({ page }) => {
  const app = createSdkApp();
  const server = await startComponentTestServer(app.folder);
  try {
    const copied = app.sdk('copy', 'w-empty-state', '--prefix', 'acme', '--commit', pinnedCommit);
    expect(copied.output).toContain('Copied 2 component(s)');

    const checked = app.sdk('check');
    expect(checked.output).toContain(`${duvayTests + smokeTests} passed`);
    expect(checked.output).toContain('duvay-sdk check: PASS');
    expect(checked.code).toBe(0);

    app.write('entry.js', "import './vendor/duvay/sdk/core.js';\nimport './ui/w-empty-state/w-empty-state.js';\nimport './ui/w-empty/w-empty.js';\n");
    execFileSync('bun', ['build', app.path('entry.js'), '--outfile', app.path('bundle.js')], { cwd: app.folder });
    expect(app.read('bundle.js').match(/class WElement\d* extends HTMLElement/g)).toHaveLength(1);

    const library = await render(page, server, libraryScripts);
    const modules = ['/ui/w-empty/w-empty.js', '/ui/w-empty-state/w-empty-state.js', '/vendor/duvay/sdk/core.js'];
    const copies = await render(page, server, modules);
    const bundled = await render(page, server, ['/bundle.js']);

    expect(copies.html).toBe(library.html);
    expect(copies.image.equals(library.image)).toBe(true);
    expect(bundled.html).toBe(library.html);
    expect(bundled.image.equals(library.image)).toBe(true);
  } finally {
    await server.close();
    app.remove();
  }
});

test('the copies of all of an application\'s tags pass their copied tests and check', async () => {
  test.setTimeout(120000);
  const app = createSdkApp();
  try {
    allowSlowDiskPageLoads(app);
    const tags = ['icon', 'alert', 'empty-state', 'skeleton-loader', 'avatar', 'bottom-nav-item', 'badge', 'snackbar', 'menu', 'bottom-navigation', 'banner', 'tabs', 'tab'];
    const copied = app.sdk('copy', ...tags.map((tag) => `w-${tag}`), '--prefix', 'acme', '--commit', pinnedCommit);
    expect(copied.output).toContain('Copied 15 component(s)');

    const checked = app.sdk('check');
    expect(checked.output).toMatch(/\d+ passed/);
    expect(checked.output).not.toMatch(/\d+ (failed|flaky)/);
    expect(checked.output).toContain('duvay-sdk check: PASS');
    expect(checked.code).toBe(0);
  } finally {
    app.remove();
  }
});
