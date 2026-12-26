import { readdirSync } from 'node:fs';
import { expect, test } from '../setup/component-test.js';
import { DocsPage } from '../setup/docs-page.js';

const EXAMPLE_FORMS = [
  { slot: 'css', label: 'CSS-class', sign: /class="(?:[^"]* )?w-/ },
  { slot: 'wc', label: 'web-component', sign: /<w-/ },
];

/* Pages that cannot show a form. Each needs a reason, and leaves the list
 * when the page shows both. */
const EXCEPTIONS = new Map([
  ['components-explorer', 'The API Explorer is a tool page that lists every element. It is not a component.'],
]);

const EXAMPLE_EDGES = /(?=slot="(?:css|wc)")|(?=<\/demo-compare>)/;

/**
 * @param {string} name
 * @returns {string[]}
 */
function missingForms(name) {
  const parts = DocsPage.content(name).split(EXAMPLE_EDGES);
  return EXAMPLE_FORMS
    .filter(({ slot, sign }) => !parts.some((part) => part.startsWith(`slot="${slot}"`) && sign.test(part)))
    .map(({ label }) => label);
}

function componentPages() {
  return readdirSync(DocsPage.componentsUrl).filter((name) => name.startsWith('components-')).sort();
}

test('every component page shows a CSS-class and a web-component example', () => {
  const lacking = componentPages()
    .filter((name) => !EXCEPTIONS.has(name))
    .flatMap((name) => missingForms(name).map((form) => `${name}: no ${form} example`));

  expect(componentPages().length).toBeGreaterThan(100);
  expect(lacking).toEqual([]);
});

test('every excepted page still lacks an example form', () => {
  const stale = [...EXCEPTIONS.keys()].filter((name) => missingForms(name).length === 0);

  expect(stale).toEqual([]);
});
