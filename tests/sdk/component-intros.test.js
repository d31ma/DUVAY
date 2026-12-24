import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import intros from '../../scripts/data/component-intros.json';

const pages = join(import.meta.dir, '../../website/client/components/docs');
const componentPages = readdirSync(pages).filter((name) => name.startsWith('components-'));
const otherLibrary = /[Vv]uetify|\bVue\b/;

function page(name) {
  return readFileSync(join(pages, name, 'tac.html'), 'utf8');
}

describe('component page intros', () => {
  test('no component page says the name of another library', () => {
    expect(componentPages.length).toBeGreaterThan(0);
    expect(componentPages.filter((name) => otherLibrary.test(page(name)))).toEqual([]);
  });

  test('every intro in the data file is on its page', () => {
    const missing = Object.entries(intros)
      .filter(([name, intro]) => !page(`components-${name}`).includes(`<p>${intro}</p>`));
    expect(missing.map(([name]) => name)).toEqual([]);
  });
});
