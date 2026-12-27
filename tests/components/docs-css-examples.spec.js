import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '../setup/component-test.js';
import { findCssExampleFaults } from '../setup/css-example-faults.js';
import { DocsPage } from '../setup/docs-page.js';

/* Overlaps that are the design: a rating draws its filled star on the outline,
 * and a fixed table footer lies over the rows that scroll under it. */
const BY_DESIGN = [
  'ratings #1: text "☆" covers "★"',
  'tables #5: text "Lists" covers "6 components"',
];

/* Accepted faults, each waiting for its own work item. A list may only shrink:
 * an entry that stops failing is reported as stale. */
const KNOWN = [
  'components-carousels #1: no such class .w-bg-secondary-container',
  'components-carousels #2: no such class .w-bg-secondary-container',
  'components-carousels #3: no such class .w-bg-secondary-container',
  'components-carousels #4: no such class .w-bg-secondary-container',
  'components-carousels #5: no such class .w-bg-secondary-container',
  'components-carousels #6: no such class .w-bg-secondary-container',
  'components-carousels #7: no such class .w-bg-secondary-container',
  'items #1: no such class .w-select__trigger',
  'items #2: no such class .w-select__trigger',
  'items #4: no such class .w-select__trigger',
  'lists #9: no such class .w-treevietoggle',
  'ratings #2: no such class .w-column',
  'ratings #4: no such class .w-column',
  'ratings #5: no such class .w-column',
  'ratings #6: no such class .w-column',
  'ratings #7: no such class .w-column',
  'ratings #8: no such class .w-column',
  'time-pickers #5: no such class .w-cluster',
  'time-pickers #7: no such class .w-col-12',
  'time-pickers #7: no such class .w-col-md-6',
  'variants #3: no such class .w-input__label',
  'variants #3: no such class .w-input__control',
];

const sourceUrl = new URL('../../src/', import.meta.url);

/* The class names the framework knows, and the starts of the names it builds. */
function sourceClasses() {
  const text = readdirSync(sourceUrl, { recursive: true })
    .filter((name) => /\.(js|css)$/.test(name))
    .map((name) => readFileSync(new URL(name, sourceUrl), 'utf8'))
    .join('\n');
  return {
    names: [...new Set(text.match(/w-[\w-]+/g))],
    prefixes: [...new Set(text.match(/w-[\w-]*-(?=\$\{|['"] *\+)/g))],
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
    const accepted = [...BY_DESIGN, ...KNOWN];
    const added = faults.filter((fault) => !accepted.includes(fault));
    expect(added, `${added.length} new faults:\n${added.join('\n')}`).toEqual([]);
    expect(accepted.filter((fault) => !faults.includes(fault))).toEqual([]);
  });
});
