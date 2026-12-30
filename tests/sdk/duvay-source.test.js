import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DuvaySource } from '../../sdk/tool/duvay-source.js';

const before = "customElements.define('w-pill', Pill);\n";
const after = "customElements.define('w-changed', Changed);\n";

let root;
let component;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'duvay-source-'));
  component = join(root, 'src', 'components', 'pill.js');
  mkdirSync(join(root, 'src', 'components'), { recursive: true });
  mkdirSync(join(root, 'sdk'), { recursive: true });
  writeFileSync(component, before);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('the DuVay source during one command', () => {
  test('reads a component once: the pin check and the tag scan share it', () => {
    const duvay = new DuvaySource(root);
    duvay.checksum();
    writeFileSync(component, after);

    expect([...duvay.tagFiles().keys()]).toEqual(['pill']);
  });

  test('computes the source checksum once', () => {
    const duvay = new DuvaySource(root);
    const first = duvay.checksum();
    writeFileSync(component, after);

    expect(duvay.checksum()).toBe(first);
  });

  test('gives the next command a fresh look', () => {
    const first = new DuvaySource(root).checksum();
    writeFileSync(component, after);

    expect(new DuvaySource(root).checksum()).not.toBe(first);
    expect([...new DuvaySource(root).tagFiles().keys()]).toEqual(['changed']);
  });
});
