import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { createSdkApp, pinnedCommit } from '../setup/sdk-app.js';

const slowDiskMinimum = 5 * 60 * 1000;
const standInDelay = 60_000;
const standInLimit = 200;
const written = ['ui/w-empty', '.duvay/base/w-empty', 'duvay.project.json'];

let app;

beforeEach(() => {
  app = createSdkApp();
});

afterEach(() => {
  app.remove();
});

async function tool(name) {
  return import(app.path('vendor', 'duvay', 'sdk', 'tool', `${name}.js`));
}

async function copyWithSlowLoader() {
  const [{ DuvaySdkTool }, { ComponentLoader }] = await Promise.all([tool('duvay-sdk-tool'), tool('component-loader')]);
  app.write('slow-loader.js', `await new Promise((done) => setTimeout(done, ${standInDelay}));\n`);
  ComponentLoader.script = app.path('slow-loader.js');
  ComponentLoader.timeout = standInLimit;
  const lines = [];
  const args = ['copy', 'w-empty', '--prefix', 'acme', '--commit', pinnedCommit];
  const code = await DuvaySdkTool.run(args, app.folder, (line) => lines.push(line));
  return { code, output: lines.join('\n') };
}

function leftBehind() {
  return written.filter((path) => existsSync(app.path(path)));
}

describe('duvay-sdk copy when the components load slowly or not at all', () => {
  test('gives a slow disk minutes to load the components', async () => {
    const { ComponentLoader } = await tool('component-loader');

    expect(ComponentLoader.timeout).toBeGreaterThanOrEqual(slowDiskMinimum);
  });

  test('stops with a clear error and writes nothing when loading takes too long', async () => {
    const result = await copyWithSlowLoader();

    expect(result.code).toBe(1);
    expect(result.output).toContain('took more than 0.2 seconds');
    expect(result.output).toContain('Nothing was copied');
    expect(leftBehind()).toEqual([]);
  });

  test('stops with the reason and writes nothing when a component cannot load', () => {
    app.append('vendor/duvay/src/components/empty.js', "\nthrow new Error('broken on purpose');\n");

    const result = app.sdk('copy', 'w-empty', '--prefix', 'acme', '--commit', pinnedCommit);

    expect(result.code).toBe(1);
    expect(result.output).toContain('broken on purpose');
    expect(result.output).toContain('Nothing was copied');
    expect(leftBehind()).toEqual([]);
  });
});
