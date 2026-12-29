import { createHash } from 'node:crypto';
import { chmod, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TACHYON_VERSION = '26.46.02';
export const TACHYON_RELEASE = `https://github.com/d31ma/KWYCKR/releases/download/v${TACHYON_VERSION}`;

export const TACHYON_ASSETS = Object.freeze({
  'darwin-arm64': {
    name: 'ty-macos-arm64',
    sha256: 'a062ed5e7523739515b25117dc3426bd1b9f7e82a6eac110611df06adff462a6',
  },
  'darwin-x64': {
    name: 'ty-macos-x64',
    sha256: '28268aa54999298eb9663e1bd7ed8b52467804e9157e0771fe00f18d879d3ed8',
  },
  'linux-arm64': {
    name: 'ty-linux-arm64',
    sha256: '3006c7bcd1bd7e879055d60492b307c2903dde61ec72bb36950ace7ff3031b2e',
  },
  'linux-x64': {
    name: 'ty-linux-x64',
    sha256: '125423c88dac3e888cc442c807f1beffc10ff8e5db2ac4cd70b331ecda5ea1fd',
  },
  'win32-x64': {
    name: 'ty-windows-x64.exe',
    sha256: '5950bc91fd7eef88e7cd03b9ef4d26ecbdb248eca9a068cb2f45576e91fb6bab',
  },
});

const websiteRoot = dirname(dirname(fileURLToPath(import.meta.url)));

export function releaseAsset(platform = process.platform, arch = process.arch) {
  const key = `${platform}-${arch}`;
  const asset = TACHYON_ASSETS[key];
  if (!asset) {
    throw new Error(`Tachyon ${TACHYON_VERSION} has no release binary for ${key}`);
  }
  return { ...asset, url: `${TACHYON_RELEASE}/${asset.name}` };
}

export function verifyReleaseMapping() {
  const assets = Object.values(TACHYON_ASSETS);
  if (assets.length !== 5 || new Set(assets.map(({ name }) => name)).size !== assets.length) {
    throw new Error('Tachyon release asset mapping is incomplete or duplicated');
  }
  for (const { name, sha256 } of assets) {
    if (!/^ty-(?:linux|macos|windows)-/.test(name) || !/^[a-f0-9]{64}$/.test(sha256)) {
      throw new Error(`Invalid pinned Tachyon release metadata for ${name}`);
    }
  }
  return true;
}

async function sha256(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex');
}

export function savedBinaryPath(asset, environment = process.env) {
  const folder = environment.DUVAY_TOOL_DIR || resolve(homedir(), '.cache', 'duvay', 'tools');
  return resolve(folder, `tachyon-${TACHYON_VERSION}`, asset.name);
}

export async function verifiedBinary(asset, environment = process.env, fetcher = fetch) {
  const path = savedBinaryPath(asset, environment);
  try {
    if (await sha256(path) === asset.sha256) return path;
  } catch {
    // A missing or unreadable cache entry is replaced below.
  }

  await mkdir(dirname(path), { recursive: true });
  const response = await fetcher(asset.url, { redirect: 'follow' });
  if (!response.ok) throw new Error(`Tachyon download failed: ${response.status} ${response.statusText}`);

  const temporary = `${path}.${process.pid}.download`;
  await writeFile(temporary, new Uint8Array(await response.arrayBuffer()));
  const actual = await sha256(temporary);
  if (actual !== asset.sha256) {
    await unlink(temporary).catch(() => {});
    throw new Error(`Tachyon checksum mismatch: expected ${asset.sha256}, received ${actual}`);
  }
  await chmod(temporary, 0o755);
  await unlink(path).catch(() => {});
  await rename(temporary, path);
  return path;
}

export function localBinary(environment = process.env) {
  const path = environment.DUVAY_TY;
  if (!path) return null;
  console.error(`Using the local Tachyon binary from DUVAY_TY: ${path}`);
  return resolve(path);
}

export function runtimeEnvironment(environment) {
  return { TAC_CACHE_DIR: resolve(websiteRoot, '.cache', 'tachyon', 'runtime'), ...environment };
}

async function main(args) {
  verifyReleaseMapping();
  if (args[0] === '--verify-mapping') {
    console.log(`Tachyon v${TACHYON_VERSION}: ${Object.keys(TACHYON_ASSETS).length} pinned release assets`);
    return;
  }

  const binary = localBinary() ?? await verifiedBinary(releaseAsset());
  const child = Bun.spawn([binary, ...args], {
    cwd: websiteRoot,
    env: runtimeEnvironment(process.env),
    stdin: 'inherit',
    stdout: 'inherit',
    stderr: 'inherit',
  });
  const code = await child.exited;
  if (code !== 0) process.exitCode = code;
}

if (import.meta.main) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
