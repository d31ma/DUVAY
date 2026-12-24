import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';
import { API_DATA } from '../../website/site/scripts/api-data.js';
import { AttributeDocs } from '../../website/site/scripts/attribute-docs.js';
import { ComponentSurface } from '../setup/component-surface.js';

const surface = new ComponentSurface(join(import.meta.dir, '../../src/components'));
const blocks = Object.values(API_DATA).flat();

function documented(tag, kind) {
  const rows = blocks.filter((block) => block.tag === tag).flatMap((block) => block[kind] ?? []);
  return new Set(rows.flatMap((row) => row[0].split(/\s*[/|]\s*/)));
}

function undocumented(kind) {
  return [...surface.tags.keys()].flatMap((tag) => {
    const known = documented(tag, kind);
    return [...surface.of(tag, kind)].filter((name) => !known.has(name)).map((name) => `${tag} ${name}`)
      .filter((entry) => !unreachable.has(entry));
  });
}

// Documented, and real, but not sent by the component's own code.
const fromTheBrowser = new Set(['w-alert-dialog click', 'w-date-picker-header click']);

// Inherited code that this element never runs.
const unreachable = new Set(['w-data-iterator update:options']);

function missingFromSource(kind) {
  return [...surface.tags.keys()].flatMap((tag) => {
    const real = surface.of(tag, kind).add('default');
    return [...documented(tag, kind)].filter((name) => !real.has(name)).map((name) => `${tag} ${name}`);
  });
}

describe('the API reference matches the component source', () => {
  test.each(['events', 'slots'])('every one of the %s in the source is documented', (kind) => {
    expect(surface.tags.size).toBeGreaterThan(0);
    expect(undocumented(kind).sort()).toEqual([]);
  });

  test.each(['events', 'slots'])('every documented one of the %s is in the source', (kind) => {
    expect(missingFromSource(kind).filter((entry) => !fromTheBrowser.has(entry)).sort()).toEqual([]);
  });
});

test('no attribute description only repeats the attribute name', () => {
  const empty = blocks.flatMap((block) => (block.attributes ?? [])
    .filter(([name, , , text]) => AttributeDocs.repeatsName(name, text)).map((row) => `${block.tag} ${row[0]}`));
  expect([...new Set(empty)].sort()).toEqual([]);
});

test('no attribute description shows raw Markdown marks', () => {
  const marked = blocks.flatMap((block) => (block.attributes ?? [])
    .filter((row) => /\*\*|`|\]\(/.test(row[3])).map((row) => `${block.tag} ${row[0]}`));
  expect([...new Set(marked)].sort()).toEqual([]);
});

function repeatedNames(block) {
  const names = (block.attributes ?? []).flatMap((row) => row[0].split(/\s*[/|]\s*/));
  return names.filter((name, index) => names.indexOf(name) !== index).map((name) => `${block.tag} ${name}`);
}

test('no attribute has two rows in one reference block', () => {
  expect([...new Set(blocks.flatMap(repeatedNames))].sort()).toEqual([]);
});
