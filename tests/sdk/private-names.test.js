import { describe, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = join(import.meta.dir, '../..');
const diskHangGuardMs = 900_000;
const readsAtOnce = 64;

const retiredCompany = String.fromCharCode(118, 121, 99, 107, 114);

const privateWords = new Set([
  '403f9d065ef3fc043f130913d69498dd14dc571b33b8ea01f788b1444214f03a',
  'b9a1fec29cf095d180ccfda274878000b57dae5a82a87521a9754ed6a396fd0b',
  '3982ea295917ab203aa0fa8d63ce9397e4a467ffabb5dc0fd2d448b0b8a2636f',
  '325ada7bd3ea1d031628a1f69530ce99f792a707fa3444a379c41a07e31eddd2',
  'ef53c4dd17e300837edf40d07b02edea8538d203b2cd7600e37706868fd6d0fc',
  '0a7b4890e81878c319aed498515511dcd54422d898d7c5bc32c8d06ddb9e3ebd',
  'c9f26cdeae2fb42f5b04d39a733c0d172fb067e3cc2c394a006c1a661bdef19a',
  '919e998ce81a5bc5ac48a2c73c5790284e738ba4838878e9f3a0e207729e24f6',
  '07f15cde5b181425db8524becd96263d600c9652c7de5b89fe1a644f8fd0724b',
  'c737e8142a927072977437977d3846acf36f5057d167cf45ea95c7423ed27a0f',
  'f7e5a1e6de05b31cbaa5fef3ae1a08f729a32bf1fe24c8009089bade5f1ae7ae',
  '84deb67e73611c9304862b5cbaf4d6d692585b6fd3a143379d086f70e616609a',
  '48bcfd4617c9cce391fef80949ffde546c8b7ae4d626236c707ea97ac94dfdae',
  '1b01f5838b4815783e03221dcf8f1560ab4c0c6800f659cb5348b9b5198cff68',
  '3e0985fe87a6bbb4edc799f9db16cb129ef3c8d35a5b50e95558eebff621094e',
  '6b70b64718ff32ae1556c2036cc013ab706486228ea7ec97ef366f7d5cc42656',
]);

const privateDriveNames = new Set([
  '1503a9e9c576367d623ad6b9d9c7c778265bedd923cc13fb0f5bd1c167d1d584',
  '860c985173d78e2d887ac9e7d9447a79c71f9b9ca4291adc11d8c55abd37876e',
  'ca06710240b9298e2437d3c072ca132181c3b5de0f5891ea9565c4f62da08947',
  'e14b2e0ac618bc83dff778896dd4394996cf355ba08a97a176f66fb9e223b76c',
  '1b36eeed3b6bef2d211b3d6b813e5c4af8e44afe76f0c2077bcb2d9bbaf71005',
  'bf3caab71c5c53991441e5727290b82745b6231e4787bd79d131d307e9196a2e',
]);

const patterns = {
  'retired company name': new RegExp(retiredCompany, 'i'),
  'home folder path': /\/Users\/(?!you\b|name\b|<|\[)[A-Za-z]/,
  'mounted volume path': /\/Volumes\/[A-Za-z]/,
  'private network address': /\.ts\.net\b|\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+\b|\b192\.168\.\d+\.\d+\b/i,
};

const hashes = new Map();

function sha256(word) {
  if (!hashes.has(word)) hashes.set(word, new Bun.CryptoHasher('sha256').update(word).digest('hex'));
  return hashes.get(word);
}

function hasListedWord(line) {
  const words = line.match(/[A-Za-z]+/g) ?? [];
  return words.some((word) => privateWords.has(sha256(word.toLowerCase())) || privateDriveNames.has(sha256(word)));
}

function kindsIn(line) {
  const kinds = Object.keys(patterns).filter((kind) => patterns[kind].test(line));
  return hasListedWord(line) ? [...kinds, 'private host, drive, person or product name'] : kinds;
}

function textOf(file) {
  return readFile(join(root, file), 'utf8').catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return '';
  });
}

async function findings(file) {
  const lines = (await textOf(file)).split('\n');
  return [file, ...lines].flatMap((line, number) => kindsIn(line).map((kind) => `${file}:${number}: ${kind}`));
}

async function findingsInAll(files) {
  const found = [];
  for (let start = 0; start < files.length; start += readsAtOnce) {
    found.push(await Promise.all(files.slice(start, start + readsAtOnce).map(findings)));
  }
  return found.flat(2);
}

describe('the public tree holds no private names', () => {
  test('no tracked file or file name holds one', async () => {
    const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
    expect(files.length).toBeGreaterThan(0);
    expect(await findingsInAll(files)).toEqual([]);
  }, diskHangGuardMs);

  test.each([
    [retiredCompany.toUpperCase(), 'retired company name'],
    [['', 'Users', 'someone', 'code'].join('/'), 'home folder path'],
    [['', 'Volumes', 'Disk'].join('/'), 'mounted volume path'],
    [['machine', 'ts', 'net'].join('.'), 'private network address'],
    [[192, 168, 0, 1].join('.'), 'private network address'],
  ])('the check reports %j', (line, kind) => {
    expect(kindsIn(line)).toContain(kind);
  });
});
