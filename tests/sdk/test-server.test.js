import { expect, test } from 'bun:test';
import { mkdtemp, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TestServer } from '../../sdk/testing/test-server.js';

async function fetchPart(server) {
  const response = await fetch(server.url('/part.js'));
  return { status: response.status, body: await response.text() };
}

async function duringRun(folder, check) {
  const server = new TestServer({ folder });
  await server.listen();
  try {
    await check(() => fetchPart(server));
  } finally {
    await server.close();
  }
}

async function withProject(check) {
  const folder = await mkdtemp(join(tmpdir(), 'duvay-sdk-server-'));
  try {
    await check({ folder, file: join(folder, 'part.js') });
  } finally {
    await rm(folder, { recursive: true });
  }
}

test('the SDK test server reads each file from disk once in a run', async () => {
  await withProject(async ({ folder, file }) => {
    await writeFile(file, 'export const part = 1;');
    await duringRun(folder, async (get) => {
      await get();
      await unlink(file);
      expect(await get()).toEqual({ status: 200, body: 'export const part = 1;' });
    });
  });
});

test('a file changed by the user is served fresh in a new run', async () => {
  await withProject(async ({ folder, file }) => {
    await writeFile(file, 'export const part = 1;');
    await duringRun(folder, async (get) => {
      expect((await get()).body).toBe('export const part = 1;');
    });
    await writeFile(file, 'export const part = 2;');
    await duringRun(folder, async (get) => {
      expect((await get()).body).toBe('export const part = 2;');
    });
  });
});

test('the SDK test server reads again a file it could not read', async () => {
  await withProject(async ({ folder, file }) => {
    await duringRun(folder, async (get) => {
      expect((await get()).status).toBe(404);
      await writeFile(file, 'export const part = 3;');
      expect(await get()).toEqual({ status: 200, body: 'export const part = 3;' });
    });
  });
});
