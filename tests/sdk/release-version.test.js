import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ReleaseVersion } from '../../sdk/release/release-version.mjs';

describe('the shared release version copy', () => {
  test('is the unchanged YCKR file', () => {
    const file = readFileSync(join(import.meta.dir, '../../sdk/release/release-version.mjs'));
    expect(createHash('sha256').update(file).digest('hex')).toBe('db040a86f272b6d980614b4314ddea110c8674347faf5f5d05c83ee25cb2780f');
  });

  test.each([
    [2026, 12, 20, '26.12.03.07', '26.12.307'],
    [2026, 12, 21, '26.12.04.01', '26.12.401'],
    [2026, 11, 1, '26.11.01.07', '26.11.107'],
    [2026, 11, 2, '26.11.02.01', '26.11.201'],
    [2026, 11, 29, '26.11.05.07', '26.11.507'],
    [2026, 11, 30, '26.11.06.01', '26.11.601'],
    [2026, 8, 31, '26.08.06.01', '26.8.601'],
    [2026, 12, 31, '26.12.05.04', '26.12.504'],
    [2027, 1, 1, '27.01.01.05', '27.1.105'],
    [2027, 1, 4, '27.01.02.01', '27.1.201'],
  ])('%i-%i-%i is %s and %s', (year, month, day, four, three) => {
    const version = ReleaseVersion.fromDate(year, month, day);
    expect([version.fourPart(), version.threePart(), ReleaseVersion.parse(three).fourPart()]).toEqual([four, three, four]);
  });

  test('an old value parses and sorts before a new one', () => {
    expect(ReleaseVersion.compare(ReleaseVersion.parse('26.46.02'), ReleaseVersion.parse('26.12.03.07'))).toBe(-1);
  });
});
