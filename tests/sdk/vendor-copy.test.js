import { expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dir, '../..');
const commonIgnoreLine = '[Rr]elease/\n';
const vendored = 'vendor/duvay/sdk';

function listed(cwd, ...options) {
  return execFileSync('git', ['ls-files', '-z', ...options], { cwd, encoding: 'utf8' }).split('\0').filter(Boolean);
}

test('a project that ignores release folders still commits the whole vendored SDK', () => {
  const project = mkdtempSync(join(tmpdir(), 'duvay-vendor-'));
  try {
    execFileSync('git', ['init', '--quiet'], { cwd: project });
    writeFileSync(join(project, '.gitignore'), commonIgnoreLine);
    cpSync(join(root, 'sdk'), join(project, vendored), { recursive: true });
    execFileSync('git', ['add', '--all'], { cwd: project });

    const committed = listed(project).map((path) => path.replace(`${vendored}/`, ''));
    const source = listed(join(root, 'sdk'), '--cached', '--others', '--exclude-standard');
    expect(source.filter((path) => !committed.includes(path))).toEqual([]);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});
