import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { DuvaySource } from '../../sdk/tool/duvay-source.js';
import { createSdkApp, pinnedCommit } from '../setup/sdk-app.js';

let app;

beforeEach(() => {
  app = createSdkApp();
});

afterEach(() => {
  app.remove();
});

function copy(...names) {
  return app.sdk('copy', ...names, '--prefix', 'acme', '--commit', pinnedCommit);
}

describe('duvay-sdk copy', () => {
  test('copies the component, its parts, its tests, a spec and a demo, and records the source', () => {
    const result = copy('w-empty-state');

    expect(result.code).toBe(0);
    expect(result.output).toContain('Copied 2 component(s):');
    expect(result.output).toContain('w-empty: wrote a render and accessibility test, because DuVay has no test file for it.');
    expect(app.read('ui/w-empty-state/w-empty-state.js')).toContain("import '../w-empty/w-empty.js';");
    expect(app.read('ui/w-empty/w-empty.js')).toContain("import { WElement, WIcons } from '../../vendor/duvay/sdk/runtime.js';");
    expect(app.read('ui/w-empty-state/w-empty-state.test.js')).toContain("from '../../vendor/duvay/sdk/testing.js';");
    expect(app.read('ui/w-empty/w-empty.spec.md')).toContain('Attributes: headline (large display text');
    expect(app.read('ui/w-empty/w-empty.demo.html')).toContain('../../vendor/duvay/sdk/core.js');
    expect(existsSync(app.path('.duvay/base/w-empty/w-empty.js'))).toBe(true);
    const [first, second] = app.data().copied;
    expect(first).toMatchObject({ tag: 'w-empty-state', folder: 'ui/w-empty-state', defines: ['w-empty-state'], needs: ['w-empty'], notes: [] });
    expect(first.source).toEqual({ release: app.data().duvay.release, commit: pinnedCommit, file: 'src/components/empty-state.js' });
    expect(first.checksum).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(second).toMatchObject({ tag: 'w-empty', defines: ['w-empty'] });
  });

  test('keeps a part that is already copied and points at it', () => {
    copy('w-empty', '--folder', 'parts');

    const result = copy('w-empty-state', '--folder', 'ui');

    expect(result.output).toContain('Copied 1 component(s):');
    expect(result.output).toContain('<w-empty> was already copied');
    expect(app.read('ui/w-empty-state/w-empty-state.js')).toContain("import '../../parts/w-empty/w-empty.js';");
    expect(app.sdk('check', '--no-tests').code).toBe(0);
  });

  test('puts a later copy next to the earlier ones when no folder is given', () => {
    copy('w-empty', '--folder', 'parts');

    copy('w-empty-state');

    expect(app.data().copied.map((entry) => entry.folder)).toEqual(['parts/w-empty', 'parts/w-empty-state']);
    expect(app.read('parts/w-empty-state/w-empty-state.js')).toContain("import '../w-empty/w-empty.js';");
  });

  test('puts a copy next to the project\'s own components when there are no copies yet', () => {
    app.sdk('new', 'pill', '--prefix', 'acme', '--folder', 'widgets', '--commit', pinnedCommit);

    copy('w-empty');

    expect(app.data().copied.map((entry) => entry.folder)).toEqual(['widgets/w-empty']);
  });

  test('imports a transition base from its own entry', () => {
    const result = copy('w-fade-transition');

    expect(result.code).toBe(0);
    const code = app.read('ui/w-fade-transition/w-fade-transition.js');
    expect(code).toContain("import { WTransition } from '../../vendor/duvay/sdk/transition.js';");
    expect(code).not.toContain('sdk/runtime.js');
    expect(app.sdk('check', '--no-tests').output).toContain('duvay-sdk check: PASS');
  });

  test('copies a file that registers several tags once and lists them all', () => {
    const result = copy('w-pie-segment');

    expect(result.code).toBe(0);
    const entry = app.data().copied.find((item) => item.tag === 'w-pie');
    expect(entry.defines).toEqual(['w-pie', 'w-pie-segment', 'w-pie-tooltip']);
    expect(app.sdk('check', '--no-tests').output).toContain('duvay-sdk check: PASS');
  });

  test.each([
    ['w-btn', 'is a core tag: it stays in DuVay'],
    ['w-nothing', 'DuVay has no component <w-nothing>'],
    ['w-data-iterator', 'cannot be copied yet: it builds on the DuVay core'],
    ['w-selection-control-group', 'cannot be copied yet'],
  ])('refuses %s and writes nothing', (name, message) => {
    const result = copy('w-empty-state', name);

    expect(result.code).toBe(2);
    expect(result.output).toContain(message);
    expect(existsSync(app.path('ui'))).toBe(false);
    expect(existsSync(app.path('duvay.project.json'))).toBe(false);
  });

  test('refuses a DuVay source that differs from the pin', () => {
    copy('w-empty');
    app.append('vendor/duvay/src/components/empty.js', '\n');

    const result = app.sdk('copy', 'w-avatar');

    expect(result.code).toBe(2);
    expect(result.output).toContain('Pin it first with "duvay-sdk pin"');
  });

  test('refuses to overwrite files or reuse the tag of the project\'s own component', () => {
    app.sdk('new', 'notice', '--prefix', 'acme', '--commit', pinnedCommit);
    const data = app.data();
    data.components.push({ tag: 'w-avatar', folder: 'ui/w-avatar' });
    app.save(data);

    const result = app.sdk('copy', 'w-avatar');

    expect(result.code).toBe(2);
    expect(result.output).toContain('w-avatar is already a component of the project.');
  });

  test('every leaving component copies, passes the static checks and bundles with one base class', () => {
    const duvay = new DuvaySource(app.vendor);
    const core = duvay.coreSet();
    const tags = [...duvay.tagFiles().keys()].filter((tag) => !core.has(tag) && !['data-iterator', 'selection-control-group'].includes(tag));

    const copied = copy(...tags.map((tag) => `w-${tag}`));

    expect(copied.code).toBe(0);
    const entries = app.data().copied;
    expect(new Set(entries.flatMap((entry) => entry.defines))).toEqual(new Set(tags.map((tag) => `w-${tag}`)));
    const checked = app.sdk('check', '--no-tests');
    expect(checked.output).toContain('duvay-sdk check: PASS');
    app.write('entry.js', ["import './vendor/duvay/sdk/core.js';", ...entries.map((entry) => `import './${entry.folder}/${entry.tag}.js';`)].join('\n'));
    execFileSync('bun', ['build', app.path('entry.js'), '--outfile', app.path('bundle.js')], { cwd: app.folder, stdio: 'pipe' });
    expect(app.read('bundle.js').match(/class WElement\d* extends HTMLElement/g)).toHaveLength(1);
  }, 120000);
});

describe('duvay-sdk copy, the tags of the same family', () => {
  test('names the card parts that it did not copy', () => {
    const result = copy('w-card');

    expect(result.code).toBe(0);
    expect(result.output).toContain('Also in DuVay and not copied:');
    expect(result.output).toContain('<w-card-subtitle> <w-card-text> <w-card-title>');
  });

  test('leaves a tag to the component with the longer name', () => {
    expect(copy('w-app').output).not.toContain('<w-app-bar-title>');
  });

  test('names nothing for a component without such tags', () => {
    expect(copy('w-empty').output).not.toContain('not copied');
  });
});
