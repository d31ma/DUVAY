import { appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DuvaySource } from '../../sdk/tool/duvay-source.js';
import { TemplateWriter } from '../../sdk/tool/template-writer.js';
import { expect, test } from '../setup/component-test.js';
import { createSdkProject, runPlaywright } from '../setup/sdk-project.js';

test.skip(({ duvayOs }) => Boolean(duvayOs), 'the SDK template does not depend on the skin');

const helperChecks = `
test('the accessibility check reports a nameless button in light and dark', async ({ mount, accessibilityErrors }) => {
  await mount('<button></button>');
  const errors = await accessibilityErrors();
  expect(errors.map((problem) => problem.theme + ':' + problem.id).sort()).toEqual(['dark:button-name', 'light:button-name']);
});

test('setTheme switches between light and dark', async ({ mount, setTheme, page }) => {
  await mount('<acme-notice text="Saved"></acme-notice>');
  const background = () => page.evaluate(() => getComputedStyle(document.querySelector('.acme-notice')).backgroundColor);
  await setTheme('light');
  const light = await background();
  await setTheme('dark');
  expect(await background()).not.toBe(light);
});

test('the demo page shows the component without errors', async ({ componentServer, page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(componentServer.url('/ui/acme-notice/acme-notice.demo.html'));
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  await expect(page.locator('.acme-notice__text')).toHaveText('Saved');
  expect(errors).toEqual([]);
});
`;

function writeNotice(project) {
  const folder = join(project.folder, 'ui', 'acme-notice');
  const values = {
    TAG: 'acme-notice',
    CLASS: 'AcmeNotice',
    RUNTIME: '../../vendor/duvay/sdk/runtime.js',
    TESTING: '../../vendor/duvay/sdk/testing.js',
    SOURCE: '../../vendor/duvay',
    SCRIPTS: '    <script type="module" src="acme-notice.js"></script>\n    <script type="module" src="../../vendor/duvay/sdk/core.js"></script>',
  };
  const files = { js: 'component.js.tmpl', css: 'component.css.tmpl', 'spec.md': 'component.spec.md.tmpl', 'test.js': 'component.test.js.tmpl', 'demo.html': 'component.demo.html.tmpl' };
  for (const [extension, template] of Object.entries(files)) {
    TemplateWriter.save(join(folder, `acme-notice.${extension}`), TemplateWriter.render(template, values));
  }
  writeFileSync(join(project.folder, 'duvay.project.json'), JSON.stringify({
    prefix: 'acme',
    duvay: {},
    components: [{ tag: 'acme-notice', folder: 'ui/acme-notice' }],
    copied: [],
  }));
  appendFileSync(join(folder, 'acme-notice.test.js'), helperChecks);
}

test('a component made from the template passes its tests and axe', async () => {
  const project = createSdkProject();
  try {
    writeNotice(project);
    const result = runPlaywright(project);
    expect(result.output).toContain('6 passed');
    expect(result.code).toBe(0);
  } finally {
    project.remove();
  }
});

test('sdk/core.js registers the core tags and only the three loose links', async ({ page, componentServer }) => {
  await page.route('**/__sdk__/core.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>core</title></head><body>
      <script>window.__defined = []; const original = customElements.define.bind(customElements);
      customElements.define = (name, ...rest) => { window.__defined.push(name); return original(name, ...rest); };</script>
      <script type="module">import '/sdk/core.js'; window.__ready = true;</script></body></html>`,
  }));
  await page.goto(componentServer.url('/__sdk__/core.html'));
  await page.waitForFunction(() => window.__ready);
  const defined = await page.evaluate(() => window.__defined);
  const tags = new DuvaySource().coreTags();
  const expected = [...tags.core, ...tags.supportParts].map((tag) => `w-${tag}`);
  const present = new Set(new DuvaySource().tagFiles().keys());
  const missing = expected.filter((tag) => present.has(tag.slice(2)) && !defined.includes(tag));
  const extra = defined.filter((tag) => !expected.includes(tag)).sort();
  expect(missing).toEqual([]);
  expect(extra).toEqual(['w-container', 'w-layout-item', 'w-spacer']);
});
