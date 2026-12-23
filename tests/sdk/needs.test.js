import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

test('the list of needs describes an application in neutral words', () => {
  const text = readFileSync(join(import.meta.dir, '..', '..', 'sdk', 'NEEDS.md'), 'utf8');

  expect(text).toContain("what one app's 13 custom tags need from");
  expect(text).toContain('Beyond that app\'s tags,');
  expect(text).toContain('one of that app\'s tags.');
});
