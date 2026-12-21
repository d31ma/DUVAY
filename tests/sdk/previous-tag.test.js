import { describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { PreviousTag } from '../../sdk/release/previous-tag.mjs';

const script = join(import.meta.dir, '../../sdk/release/previous-tag.mjs');
const OLD_TAGS = ['v26.24.12', 'v26.27.04', 'v26.31.06', 'v26.35.01', 'v26.35.01-1', 'v26.46.03'];

describe('the tag that release notes start from', () => {
  test('a new release starts from the newest older date, not the highest number', () => {
    expect(PreviousTag.of('26.12.03.07', [...OLD_TAGS, 'v26.12.02.03'])).toBe('v26.12.02.03');
  });

  test('the new form of an earlier date is older than the old form of a later date', () => {
    expect(PreviousTag.of('26.12.03.07', ['v26.12.01.01', 'v26.46.03'])).toBe('v26.46.03');
    expect(PreviousTag.of('26.12.03.07', ['v26.12.03.06', 'v26.46.03'])).toBe('v26.12.03.06');
  });

  test('the unreal tag v26.24.12 is skipped', () => {
    expect(PreviousTag.of('26.27.05', ['v26.24.12'])).toBe('');
    expect(PreviousTag.of('26.27.05', ['v26.24.12', 'v26.27.04'])).toBe('v26.27.04');
  });

  test('a second release of the same day follows the first', () => {
    expect(PreviousTag.of('26.35.01-1', OLD_TAGS)).toBe('v26.35.01');
  });

  test('the tag of the release itself is never its own start', () => {
    expect(PreviousTag.of('26.46.03', OLD_TAGS)).toBe('v26.35.01-1');
  });

  test('tags that are not versions are ignored', () => {
    expect(PreviousTag.of('26.12.03.07', ['latest', 'v26.46.03', 'nightly-1'])).toBe('v26.46.03');
  });

  test('there is no start when no older tag exists', () => {
    expect(PreviousTag.of('26.12.03.07', [])).toBe('');
  });

  test('the command reads tags from standard input and prints the choice', () => {
    const run = spawnSync(process.execPath, [script, '26.12.03.07'], { encoding: 'utf8', input: `${OLD_TAGS.join('\n')}\n` });
    expect(run.stdout).toBe('v26.46.03\n');
  });

  test('the command prints an empty line when nothing is older', () => {
    const run = spawnSync(process.execPath, [script, '26.12.03.07'], { encoding: 'utf8', input: '' });
    expect(run.stdout).toBe('\n');
  });
});
