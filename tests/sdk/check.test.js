import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { Checksum } from '../../sdk/tool/checksum.js';
import { createSdkApp, pinnedCommit } from '../setup/sdk-app.js';
import { runInProject } from '../setup/sdk-project.js';

const code = 'ui/acme-notice/acme-notice.js';
const styles = 'ui/acme-notice/acme-notice.css';
const spec = 'ui/acme-notice/acme-notice.spec.md';

let app;

beforeEach(() => {
  app = createSdkApp('notice');
});

afterEach(() => {
  app.remove();
});

function check() {
  return app.sdk('check', '--no-tests');
}

function expectFailure(letter, ...messages) {
  const result = check();
  const failed = /duvay-sdk check: FAIL \(([^)]*)\)/.exec(result.output)?.[1].split(', ') ?? [];
  expect(failed).toContain(letter);
  expect(result.code).toBe(1);
  for (const message of messages) expect(result.output).toContain(message);
}

function addCopy(app, { commit = pinnedCommit } = {}) {
  mkdirSync(app.path('ui/w-pill'), { recursive: true });
  app.write('ui/w-pill/w-pill.js', "import { WElement } from '../../vendor/duvay/sdk/runtime.js';\nclass WPill extends WElement {\n  static attrs = ['label'];\n}\ncustomElements.define('w-pill', WPill);\n");
  app.write('ui/w-pill/w-pill.css', '');
  app.write('ui/w-pill/w-pill.spec.md', '# w-pill\nAttributes: label (string)\n');
  app.write('ui/w-pill/w-pill.test.js', "import { test } from '../../vendor/duvay/sdk/testing.js';\ntest('x', () => {});\n");
  app.write('ui/w-pill/w-pill.demo.html', '<w-pill></w-pill>\n');
  const checksum = Checksum.ofFiles([app.path('ui/w-pill/w-pill.js'), app.path('ui/w-pill/w-pill.css')]);
  const data = app.data();
  data.copied.push({ tag: 'w-pill', folder: 'ui/w-pill', defines: ['w-pill'], needs: [], source: { commit, release: data.duvay.release, file: 'src/components/pill.js' }, checksum, notes: [] });
  app.save(data);
}

describe('duvay-sdk check on the template', () => {
  test('passes with no edit', () => {
    const result = check();

    expect(result.output).toContain('duvay-sdk check: PASS (check h was not run)');
    expect(result.code).toBe(0);
  });

  test('ignores banned words in comments and strings', () => {
    app.append(code, "// eval(1) and fetch('/x') are only words here\nexport const note = 'new Function(\"x\") document.write';\n");

    expect(check().code).toBe(0);
  });

  test('accepts copied components, nested rules and token colours', () => {
    addCopy(app);
    app.append(styles, '.acme-notice:hover .acme-notice__text { color: var(--w-text-subtle); margin: -1px 0 0; }\n@media (min-width: 40rem) { .acme-notice { padding: var(--w-space-4); white-space: nowrap; } }\n@keyframes acme-notice-in { from { opacity: 0; } to { opacity: 1; } }\n');

    const result = check();

    expect(result.output).toContain('duvay-sdk check: PASS');
    expect(result.code).toBe(0);
  });
});

describe('a: the project file and the five files', () => {
  test('a missing file fails', () => {
    rmSync(app.path('ui/acme-notice/acme-notice.demo.html'));

    expectFailure('a', 'ui/acme-notice/acme-notice.demo.html: Missing file.');
  });

  test('a broken project file fails', () => {
    app.write('duvay.project.json', '{ "prefix": ');

    const result = check();

    expect(result.code).toBe(1);
    expect(result.output).toContain('FAIL (a)');
    expect(result.output).toContain('not valid JSON');
  });

  test('missing settings fail', () => {
    const data = app.data();
    delete data.duvay.checksum;
    data.duvay.commit = 'abc';
    app.save(data);

    const result = check();

    expect(result.output).toContain('duvay.commit must be a full 40-character commit.');
    expect(result.output).toContain('duvay.checksum is missing. Run "duvay-sdk pin".');
  });
});

describe('b: names', () => {
  test('a tag without the project prefix fails', () => {
    const data = app.data();
    data.components[0].tag = 'other-notice';
    app.save(data);

    const result = check();

    expect(result.output).toContain('"other-notice" must be lowercase with hyphens and start with "acme-"');
  });

  test('a tag used twice fails', () => {
    addCopy(app);
    const data = app.data();
    data.copied.push({ ...data.copied[0] });
    app.save(data);

    expect(check().output).toContain('"w-pill" is used twice.');
  });

  test('registering a new w- tag fails', () => {
    app.append(code, "customElements.define('w-new-thing', class extends HTMLElement {});\n");

    expectFailure('b', 'Registers <w-new-thing>. Never register a new w- tag.');
  });

  test('registering a name that is not plain text fails', () => {
    app.append(code, 'const name = \'acme\' + \'-x\';\ncustomElements.define(name, class extends HTMLElement {});\n');

    expectFailure('b', 'a name that is not written as plain text');
  });
});

describe('c: banned calls and imports', () => {
  test.each([
    ["eval('1');", 'eval is not allowed.'],
    ["new Function('return 1')();", 'new Function is not allowed.'],
    ["document.write('x');", 'document.write is not allowed.'],
    ["document.body.attachShadow({ mode: 'open' });", 'no Shadow DOM'],
    ["fetch('/data');", 'No network calls'],
    ['new WebSocket(location.href);', 'No network calls'],
    ["WElement.prototype._esc = (text) => text;", 'Do not change WElement'],
    ["customElements.get('w-btn').attrs = [];", 'Do not change DuVay classes'],
    ['const name = "./x.js"; import(name);', 'dynamic import needs a plain text path'],
  ])('%s fails', (line, message) => {
    app.append(code, `${line}\n`);

    expectFailure('c', message);
  });

  test.each([
    ["import '../../vendor/duvay/src/components/base.js';", 'outside the public runtime'],
    ["import '../../vendor/duvay/src/duvay-wc.js';", 'outside the public runtime'],
    ["import 'duvay/utils.js';", 'outside the public runtime'],
    ["import 'https://example.com/x.js';", 'Imports from the network'],
    ["import './missing.js';", 'does not exist'],
  ])('%s fails', (line, message) => {
    app.write(code, `${line}\n${app.read(code)}`);

    expectFailure('c', message);
  });

  test('a test file may not import DuVay internals either', () => {
    app.replace('ui/acme-notice/acme-notice.test.js', "from '../../vendor/duvay/sdk/testing.js';", "from '../../vendor/duvay/sdk/testing.js';\nimport '../../vendor/duvay/src/components/utils.js';");

    expectFailure('c', 'outside the public runtime');
  });
});

describe('d: styles', () => {
  test.each([
    ['.acme-notice { color: #fff; }', 'Raw colour "#fff"'],
    ['.acme-notice { color: red; }', 'Raw colour "red"'],
    ['.acme-notice { background: rgb(0 0 0); }', 'Raw colour "rgb("'],
    ['.acme-notice { border-color: var(--w-border, #000); }', 'Raw colour "#000"'],
    ['.acme-notice { margin: 4px; }', '"4px": px is only for 1px lines'],
    ['.acme-notice { padding: calc(1rem - 12px); }', '"12px"'],
    ['.acme-notice .w-btn { margin: 0; }', 'Never use .w- selectors'],
    ['div.acme-notice { margin: 0; }', 'must start with "acme-notice"'],
    ['.acme-notice-extra { margin: 0; }', 'must start with "acme-notice"'],
    ['@media (min-width: 40rem) { p { margin: 0; } }', 'must start with "acme-notice"'],
    ['@keyframes spin { to { opacity: 0; } }', 'The animation name "spin" must start with "acme-notice"'],
    ['.acme-notice { & .w-icon { margin: 0; } }', 'Never use .w- selectors'],
  ])('%s fails', (rule, message) => {
    app.append(styles, `${rule}\n`);

    expectFailure('d', message);
  });
});

describe('e: spec attributes', () => {
  test('an attribute missing from the spec fails', () => {
    app.replace(spec, 'Attributes: text (string, empty); action-text (string, empty = no button)', 'Attributes: text (string, empty)');

    expectFailure('e', 'The code has attributes the spec does not list: action-text.');
  });

  test('an attribute only in the spec fails', () => {
    app.replace(spec, 'Attributes: text', 'Attributes: tone (string); text');

    expectFailure('e', 'The spec lists attributes the code does not have: tone.');
  });

  test('a component that cannot be loaded fails', () => {
    app.append(code, 'throw new Error("boom");\n');

    expectFailure('e', 'Cannot load it to read its attributes: boom');
  });
});

describe('f: copied components', () => {
  test('a change with no note fails', () => {
    addCopy(app);
    app.append('ui/w-pill/w-pill.js', '\n');

    expectFailure('f', 'w-pill changed since it was copied or noted');
  });

  test('an unknown source commit fails', () => {
    addCopy(app, { commit: 'unknown' });

    expectFailure('f', 'The source commit of w-pill is unknown.');
  });
});

describe('g: the DuVay source', () => {
  test('an edited core file fails', () => {
    app.append('vendor/duvay/src/components/btn.js', '\n// edited\n');

    expectFailure('g', 'The DuVay source differs from the pinned one');
  });

  test('a different release fails', () => {
    const data = app.data();
    data.duvay.release = '20.01.01';
    app.save(data);

    expectFailure('g', 'The project pins DuVay 20.01.01');
  });

  test('a git checkout at another commit or with changes fails', () => {
    const git = (...args) => execFileSync('git', ['-C', app.vendor, ...args], { encoding: 'utf8' });
    git('init', '-q');
    git('add', '-A');
    git('-c', 'user.email=a@example.com', '-c', 'user.name=a', 'commit', '-qm', 'one');
    writeFileSync(app.path('vendor/duvay/extra.txt'), 'x');

    const result = check();

    expect(result.output).toContain(`but the project pins ${pinnedCommit}`);
    expect(result.output).toContain('Files in the DuVay checkout were changed: ?? extra.txt');
  });
});

describe('h: component tests', () => {
  test('a project without "type": "module" is told what to add, before any browser starts', () => {
    app.write('package.json', '{ "name": "sdk-app", "private": true }\n');

    const result = app.sdk('check');

    expect(result.code).toBe(1);
    expect(result.output).toContain('FAIL (h)');
    expect(result.output).toContain('The tests need "type": "module" in your package.json');
  });
});

test('duvay-sdk check says that it needs Bun when Node runs it', () => {
  const result = runInProject(app, 'node', ['vendor/duvay/sdk/duvay-sdk.js', 'check', '--no-tests']);

  expect(result.output).toContain('duvay-sdk check needs Bun');
  expect(result.output).not.toContain('syntax error');
  expect(result.code).toBe(2);
});
