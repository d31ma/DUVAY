import { expect, test } from 'bun:test';
import { mkdtemp, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startComponentTestServer } from '../setup/component-test-server.js';

async function withServedFolder(check) {
  const folder = await mkdtemp(join(tmpdir(), 'duvay-server-'));
  const server = await startComponentTestServer(folder);
  const get = async (name) => {
    const response = await fetch(server.url(`/${name}`));
    return { status: response.status, body: await response.text() };
  };
  try {
    await check({ file: join(folder, 'part.js'), get });
  } finally {
    await server.close();
    await rm(folder, { recursive: true });
  }
}

test('the component test server reads each file from disk once', async () => {
  await withServedFolder(async ({ file, get }) => {
    await writeFile(file, 'export const part = 1;');
    await get('part.js');
    await unlink(file);
    expect(await get('part.js')).toEqual({ status: 200, body: 'export const part = 1;' });
  });
});

test('a file that could not be read is read again', async () => {
  await withServedFolder(async ({ file, get }) => {
    expect((await get('part.js')).status).toBe(404);
    await writeFile(file, 'export const part = 2;');
    expect(await get('part.js')).toEqual({ status: 200, body: 'export const part = 2;' });
  });
});
