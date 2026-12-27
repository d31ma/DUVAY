import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '../setup/component-test.js';
import { findCssExampleFaults } from '../setup/css-example-faults.js';
import { DocsPage } from '../setup/docs-page.js';

/* Accepted faults, each waiting for its own work item. A list may only shrink:
 * an entry that stops failing is reported as stale. */
const KNOWN = [];

const sourceUrl = new URL('../../src/', import.meta.url);

/* The class names the framework knows, and the starts of the names it builds. */
function sourceClasses() {
  const text = readdirSync(sourceUrl, { recursive: true })
    .filter((name) => /\.(js|css)$/.test(name))
    .map((name) => readFileSync(new URL(name, sourceUrl), 'utf8'))
    .join('\n');
  return {
    names: [...new Set(text.match(/w-[\w-]+/g))],
    prefixes: [...new Set(text.match(/w-[\w-]*-(?=\$\{)/g))],
  };
}

function docsPages() {
  return readdirSync(DocsPage.componentsUrl)
    .filter((name) => existsSync(new URL(`${name}/tac.html`, DocsPage.componentsUrl)))
    .sort();
}

async function cssExamples(page, name) {
  return page.evaluate((source) => {
    const parsed = new DOMParser().parseFromString(source, 'text/html');
    return [...parsed.querySelectorAll('[slot="css"]')].map((example) => example.innerHTML);
  }, DocsPage.content(name));
}

async function pageFaults(page, mount, name, classes) {
  const faults = [];
  for (const [index, html] of (await cssExamples(page, name)).entries()) {
    await mount(html);
    const found = await page.evaluate(findCssExampleFaults, classes);
    faults.push(...found.map((fault) => `${name} #${index + 1}: ${fault}`));
  }
  return faults;
}

test.describe('CSS-class examples', () => {
  test.beforeEach(({ duvayOs }) => {
    test.skip(duvayOs !== '', 'markup faults do not depend on the skin');
  });

  test('every CSS-class example draws without a fault', async ({ page, mount }) => {
    test.setTimeout(300000);
    const classes = sourceClasses();
    const faults = [];
    for (const name of docsPages()) {
      faults.push(...await pageFaults(page, mount, name, classes));
    }
    const added = faults.filter((fault) => !KNOWN.includes(fault));
    expect(added, `${added.length} new faults:\n${added.join('\n')}`).toEqual([]);
    expect(KNOWN.filter((fault) => !faults.includes(fault))).toEqual([]);
  });
});
