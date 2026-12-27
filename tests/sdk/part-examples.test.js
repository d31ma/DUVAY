import { describe, expect, test } from 'bun:test';
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const pages = join(import.meta.dir, '../../website/client/components/docs');
const parts = [
  'alert-title', 'banner-actions', 'banner-text', 'btn-group', 'card-subtitle', 'class-icon',
  'component-icon', 'ligature-icon', 'svg-icon', 'data-table-footer', 'date-picker-header',
  'dialog-transition', 'list-item-title', 'list-item-subtitle', 'list-subheader', 'stepper-item',
];

// Read while the file loads, where no test time limit counts.
const sources = await Promise.all(
  readdirSync(pages).map((name) => readFile(join(pages, name, 'tac.html'), 'utf8')),
);
const elementExamples = sources.flatMap((source) => source.split(/(?=slot="(?:css|wc)")|(?=<\/demo-compare>)/))
  .filter((part) => part.startsWith('slot="wc"'));

describe('element examples in the docs', () => {
  test('every listed part has a web-component example', () => {
    const lacking = parts.filter((name) => !elementExamples.some((part) => new RegExp(`<w-${name}[\\s>/]`).test(part)));
    expect(lacking).toEqual([]);
  });
});
