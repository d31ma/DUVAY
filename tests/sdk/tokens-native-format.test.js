import { expect, test } from 'bun:test';
import { fileURLToPath } from 'node:url';

test('the generated Rust tokens are already formatted', () => {
  const path = fileURLToPath(new URL('../../linux/src/tokens.rs', import.meta.url));

  const result = Bun.spawnSync(['rustfmt', '--edition', '2021', '--check', path]);

  expect(result.exitCode).toBe(0);
});
