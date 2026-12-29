import { expect, test } from 'bun:test';
import { mkdtemp, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ComponentServer } from '../../sdk/testing/component-server.js';
import { TestServer } from '../../sdk/testing/test-server.js';

const oneTime = new Date('2026-01-01T00:00:00Z');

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

async function writeAtOneTime(file, text) {
  await writeFile(file, text);
  await utimes(file, oneTime, oneTime);
}

test('the SDK test server does not read again a file that did not change', async () => {
  await withProject(async ({ folder, file }) => {
    await writeAtOneTime(file, 'export const part = 1;');
    await duringRun(folder, async (get) => {
      await get();
      await writeAtOneTime(file, 'export const part = 2;');
      expect(await get()).toEqual({ status: 200, body: 'export const part = 1;' });
    });
  });
});

test('a file changed by the user is served fresh in a new run', async () => {
  await withProject(async ({ folder, file }) => {
    await writeAtOneTime(file, 'export const part = 1;');
    await duringRun(folder, async (get) => {
      expect((await get()).body).toBe('export const part = 1;');
    });
    await writeAtOneTime(file, 'export const part = 2;');
    await duringRun(folder, async (get) => {
      expect((await get()).body).toBe('export const part = 2;');
    });
  });
});

test('a file changed during a run is served fresh', async () => {
  await withProject(async ({ folder, file }) => {
    await writeAtOneTime(file, 'export const part = 1;');
    await duringRun(folder, async (get) => {
      await get();
      await writeFile(file, 'export const part = 2;');
      expect(await get()).toEqual({ status: 200, body: 'export const part = 2;' });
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

test('every worker of a run uses the one server that global setup started', async () => {
  await withProject(async ({ folder, file }) => {
    await writeFile(file, 'export const part = 4;');
    const shared = await ComponentServer.share({ folder });
    try {
      const first = await ComponentServer.connect({ folder });
      const second = await ComponentServer.connect({ folder });
      expect(first.url('/part.js')).toBe(second.url('/part.js'));
      expect((await fetchPart(first)).body).toBe('export const part = 4;');
    } finally {
      delete process.env[ComponentServer.addressVariable];
      await shared.close();
    }
  });
});

test('a worker with no shared server starts its own', async () => {
  await withProject(async ({ folder, file }) => {
    await writeFile(file, 'export const part = 5;');
    const own = await ComponentServer.connect({ folder });
    try {
      expect((await fetchPart(own)).body).toBe('export const part = 5;');
    } finally {
      await own.close();
    }
  });
});
