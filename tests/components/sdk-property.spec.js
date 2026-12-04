import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '../setup/component-test.js';
import { createSdkApp } from '../setup/sdk-app.js';
import { repositoryRoot } from '../setup/sdk-project.js';

test.skip(({ duvayOs }) => Boolean(duvayOs), 'the SDK guide does not depend on the skin');

const guideHeading = '## Lists and objects from the page';

function guideExamples() {
  const guide = readFileSync(join(repositoryRoot, 'sdk', 'AGENTS.md'), 'utf8');
  const section = guide.split(guideHeading)[1].split('\n## ')[0];
  const blocks = [...section.matchAll(/```js\n([\s\S]*?)```/g)].map((match) => match[1]);
  return { component: blocks[0], tests: blocks[1] };
}

const pageSource = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>property</title></head>
<body><main id="root"></main>
<script type="module">
import '/src/components/base.js';
import { WElement, wValueList } from '/sdk/runtime.js';

class AttributeOnly extends WElement {
  static attrs = ['items'];
  _template() { return '<ul>' + wValueList(this._attr('items', '')).map((tag) => '<li>' + this._esc(tag) + '</li>').join('') + '</ul>'; }
}

class WithSetter extends WElement {
  static attrs = ['items'];
  get items() { return wValueList(this._dataAttr('items', '')); }
  set items(value) { this._setData('items', value); }
  _template() { return '<ul>' + this.items.map((tag) => '<li>' + this._esc(tag) + '</li>').join('') + '</ul>'; }
}

const root = document.querySelector('#root');
root.innerHTML = '<attribute-only id="a"></attribute-only><with-setter id="b"></with-setter>';
root.querySelector('#a').items = ['red', 'blue'];
root.querySelector('#b').items = ['red', 'blue'];
customElements.define('attribute-only', AttributeOnly);
customElements.define('with-setter', WithSetter);
window.__ready = true;
</script></body></html>`;

test('the guide example for lists and objects passes duvay-sdk check', async () => {
  const { component, tests } = guideExamples();
  const app = createSdkApp('tag-list');
  try {
    app.write('ui/acme-tag-list/acme-tag-list.js', component);
    app.write('ui/acme-tag-list/acme-tag-list.test.js', tests);
    const spec = 'ui/acme-tag-list/acme-tag-list.spec.md';
    app.write(spec, app.read(spec).replace(/^Attributes:.*$/m, 'Attributes: items (comma list or JSON list, empty)'));

    const result = app.sdk('check');
    expect(result.output).toContain('duvay-sdk check: PASS');
    expect(result.code).toBe(0);
  } finally {
    app.remove();
  }
});

test('a list set before the element is defined reaches a setter and is ignored by an attribute-only component', async ({ page, componentServer }) => {
  await page.route('**/__sdk__/page.html', (route) => route.fulfill({ contentType: 'text/html', body: pageSource }));
  await page.goto(componentServer.url('/__sdk__/page.html'));
  await page.waitForFunction(() => window.__ready);

  await expect(page.locator('#b li')).toHaveText(['red', 'blue']);
  await expect(page.locator('#a ul')).toHaveCount(1);
  await expect(page.locator('#a li')).toHaveCount(0);
});
