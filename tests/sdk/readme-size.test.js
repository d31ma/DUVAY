import { afterAll, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ReadmeSize } from '../../scripts/readme-size.mjs';

const repository = ReadmeSize.root;
const stated = '~100 KiB readable / ~100 KiB minified), a ~100 KiB minified behavior layer, '
  + 'a ~100 KiB minified motion add-on, ~1 MiB readable, ~100 KiB minified.';
const statedBytes = {
  'duvay.css': 102400,
  'duvay.min.css': 102400,
  'duvay.min.js': 102400,
  'duvay-motion.min.js': 102400,
  'duvay-wc.js': 1048576,
  'duvay-wc.min.js': 102400,
};

afterAll(() => {
  ReadmeSize.root = repository;
});

async function problemsWhenTheBuildHasGrownBy(factor) {
  const folder = await mkdtemp(join(tmpdir(), 'duvay-sizes-'));
  const built = Object.fromEntries(Object.entries(statedBytes).map(([file, bytes]) => [file, bytes * factor]));
  await mkdir(join(folder, 'dist'));
  await writeFile(join(folder, 'README.md'), stated);
  await writeFile(join(folder, 'dist', 'sizes.json'), JSON.stringify(built));
  ReadmeSize.root = folder;
  const problems = ReadmeSize.problems();
  await rm(folder, { recursive: true });
  return problems;
}

test('a normal change of the build does not fail the README size check', async () => {
  expect(await problemsWhenTheBuildHasGrownBy(1.05)).toEqual([]);
});

test('README figures that are far from the build are reported', async () => {
  expect(await problemsWhenTheBuildHasGrownBy(1.25)).toHaveLength(Object.keys(statedBytes).length);
});
