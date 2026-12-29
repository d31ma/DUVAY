import { expect, test } from 'bun:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dir, '../..');
const diskHangGuardMs = 900_000;

test('a generator run reproduces the committed reference file', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'duvay-api-'));
  const written = join(folder, 'generated-api-data.js');
  const run = Bun.spawnSync([process.execPath, 'scripts/generate-component-docs.mjs', written], { cwd: root });

  const fresh = await readFile(written, 'utf8');
  await rm(folder, { recursive: true });
  const committed = await readFile(join(root, 'website/site/scripts/generated-api-data.js'), 'utf8');

  expect(run.exitCode).toBe(0);
  expect(fresh === committed).toBe(true);
}, diskHangGuardMs);
