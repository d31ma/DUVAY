import { afterAll, describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  localBinary,
  releaseAsset,
  runtimeEnvironment,
  savedBinaryPath,
  TACHYON_ASSETS,
  TACHYON_RELEASE,
  TACHYON_VERSION,
  verifiedBinary,
  verifyReleaseMapping,
} from './ty.mjs';

describe('pinned Tachyon runner', () => {
  test('maps every published v26.46.02 binary to an exact checksum', () => {
    expect(TACHYON_VERSION).toBe('26.46.02');
    expect(verifyReleaseMapping()).toBe(true);
    expect(Object.keys(TACHYON_ASSETS).sort()).toEqual([
      'darwin-arm64',
      'darwin-x64',
      'linux-arm64',
      'linux-x64',
      'win32-x64',
    ]);
  });

  test('builds the official release URL and rejects unsupported runners', () => {
    expect(releaseAsset('linux', 'x64')).toEqual({
      name: 'ty-linux-x64',
      sha256: '125423c88dac3e888cc442c807f1beffc10ff8e5db2ac4cd70b331ecda5ea1fd',
      url: `${TACHYON_RELEASE}/ty-linux-x64`,
    });
    expect(() => releaseAsset('win32', 'arm64')).toThrow(
      'Tachyon 26.46.02 has no release binary for win32-arm64',
    );
  });

  test('uses a local binary only when DUVAY_TY names one', () => {
    expect(localBinary({})).toBeNull();
    expect(localBinary({ DUVAY_TY: '/opt/tachyon/ty' })).toBe('/opt/tachyon/ty');
  });

  test('keeps the tool cache inside the website folder, not behind a link outside the repo', () => {
    expect(runtimeEnvironment({}).TAC_CACHE_DIR).toBe(resolve(import.meta.dir, '..', '.cache', 'tachyon', 'runtime'));
  });

  test('keeps a cache folder that the caller chose', () => {
    expect(runtimeEnvironment({ TAC_CACHE_DIR: '/opt/cache' }).TAC_CACHE_DIR).toBe('/opt/cache');
  });
});

describe('saved copy of the pinned tool', () => {
  const bytes = 'saved tool';
  const asset = {
    name: 'tool',
    sha256: createHash('sha256').update(bytes).digest('hex'),
    url: 'https://example.invalid/tool',
  };
  const folders = [];
  const noNetwork = () => {
    throw new Error('the network was used');
  };

  async function savedEnvironment(content) {
    const folder = await mkdtemp(join(tmpdir(), 'saved-tools-'));
    folders.push(folder);
    await mkdir(join(folder, `tachyon-${TACHYON_VERSION}`));
    await writeFile(join(folder, `tachyon-${TACHYON_VERSION}`, asset.name), content);
    return { DUVAY_TOOL_DIR: folder };
  }

  afterAll(() => Promise.all(folders.map((folder) => rm(folder, { recursive: true, force: true }))));

  test('is used from the DUVAY_TOOL_DIR folder without a download', async () => {
    const environment = await savedEnvironment(bytes);

    const path = await verifiedBinary(asset, environment, noNetwork);

    expect(path).toBe(savedBinaryPath(asset, environment));
  });

  test('is replaced by a download when its checksum is wrong', async () => {
    const environment = await savedEnvironment('changed');

    const path = await verifiedBinary(asset, environment, async () => new Response(bytes));

    expect(await readFile(path, 'utf8')).toBe(bytes);
  });

  test('is kept as it was when the download has a wrong checksum', async () => {
    const environment = await savedEnvironment('changed');

    const result = verifiedBinary(asset, environment, async () => new Response('other'));

    await expect(result).rejects.toThrow('checksum mismatch');
    expect(await readFile(savedBinaryPath(asset, environment), 'utf8')).toBe('changed');
  });

  test('is looked for in the user cache folder when DUVAY_TOOL_DIR is not set', () => {
    expect(savedBinaryPath(asset, {})).toBe(
      join(homedir(), '.cache', 'duvay', 'tools', `tachyon-${TACHYON_VERSION}`, asset.name),
    );
  });
});
