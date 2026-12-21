import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const folder = new URL('../../apple/Sources/DuVay/Fonts/', import.meta.url);
const read = (name) => readFileSync(new URL(name, folder));
const sha256 = (name) => createHash('sha256').update(read(name)).digest('hex');

const faces = [
  'IBMPlexSans-Bold.otf',
  'IBMPlexSans-Medium.otf',
  'IBMPlexSans-Regular.otf',
  'IBMPlexSans-SemiBold.otf',
];

describe('the Apple package bundles the brand font as released', () => {
  test('it holds the four weights the components use, the license and the record', () => {
    expect(readdirSync(folder).sort()).toEqual([...faces, 'LICENSE.txt', 'SOURCE.txt']);
  });

  test.each([...faces, 'LICENSE.txt'])('%s has the recorded SHA-256', (name) => {
    expect(read('SOURCE.txt').toString()).toContain(`${sha256(name)}  ${name}`);
  });

  test('the record names the release and the checksum of its zip', () => {
    const record = read('SOURCE.txt').toString();
    expect(record).toContain('@ibm/plex-sans 1.3.6');
    expect(record).toContain('a52bd405930040a6bfdb5c8aff67f1b7205538999986e2186d8f8895ca6a5de1');
  });

  test('the license is the SIL Open Font License 1.1', () => {
    expect(read('LICENSE.txt').toString()).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });
});
