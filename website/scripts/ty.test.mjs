import { describe, expect, test } from 'bun:test';
import { resolve } from 'node:path';
import {
  localBinary,
  releaseAsset,
  runtimeEnvironment,
  TACHYON_ASSETS,
  TACHYON_RELEASE,
  TACHYON_VERSION,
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
