import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repositoryRoot } from '../setup/sdk-project.js';

const scripts = JSON.parse(readFileSync(join(repositoryRoot, 'package.json'), 'utf8')).scripts;
const longLimit = '--timeout 60000';

describe('the SDK tests on a busy machine', () => {
  test('have the long time limit', () => {
    expect(scripts['test:sdk']).toContain(longLimit);
  });

  test('run with that limit in verify', () => {
    expect(scripts.verify).toContain('bun run test:sdk');
  });
});
