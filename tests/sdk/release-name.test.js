import { describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { ReleaseName } from '../../sdk/release/release-name.mjs';

const script = join(import.meta.dir, '../../sdk/release/release-name.mjs');
const run = (...argv) => spawnSync(process.execPath, [script, ...argv], { encoding: 'utf8' });

describe('the release name of a package version', () => {
  test.each([
    ['26.12.307', '26.12.03.07'],
    ['26.12.307-1', '26.12.03.07-1'],
    ['26.12.03.07', '26.12.03.07'],
    ['26.46.03', '26.46.03'],
    ['26.35.01-1', '26.35.01-1'],
    ['26.24.12', '26.24.12'],
  ])('%s is released as %s', (version, name) => {
    expect(ReleaseName.of(version)).toBe(name);
  });

  test.each(['', 'v26.12.307', '26.12.605', '26.12.06.05'])('refuses %p', (version) => {
    expect(() => ReleaseName.of(version)).toThrow('release version');
  });

  test.each([
    ['26.12.307', '26.12.03.07'],
    ['26.12.307-2', '26.12.03.07-2'],
  ])('a new release accepts %s', (version, name) => {
    expect(ReleaseName.ofNew(version)).toBe(name);
  });

  test.each(['26.46.02', '26.12.03.07', '26.12.605', '26.012.307'])('a new release refuses %s', (version) => {
    expect(() => ReleaseName.ofNew(version)).toThrow('release version');
  });
});

describe('whether latest moves', () => {
  test.each([
    ['26.46.03', '26.12.03.07', true],
    ['26.12.03.07', '26.46.03', false],
    ['26.12.03.07', '26.12.03.07', true],
    ['26.12.03.07', '26.12.03.07-1', true],
    ['26.12.03.07-1', '26.12.03.07', false],
    ['26.12.05.04', '27.01.01.05', true],
    ['26.12.03.07', '26.24.12', false],
    ['26.24.12', '26.27.04', true],
  ])('from %s to %s is %p', (current, incoming, moves) => {
    expect(ReleaseName.advances(current, incoming)).toBe(moves);
  });
});

describe('the release name command', () => {
  test.each([
    [['of', '26.12.307'], '26.12.03.07\n'],
    [['new', '26.12.307'], '26.12.03.07\n'],
    [['advances', '26.46.03', '26.12.03.07'], 'true\n'],
  ])('%p prints %p', (argv, output) => {
    expect(run(...argv).stdout).toBe(output);
  });

  test.each([[['new', '26.46.03']], [['unknown']], [[]]])('%p fails', (argv) => {
    expect(run(...argv).status).toBe(1);
  });
});
