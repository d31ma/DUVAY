import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createSdkProject, runInProject } from '../setup/sdk-project.js';

const commit = 'a'.repeat(40);

let project;

beforeEach(() => {
  project = createSdkProject();
});

afterEach(() => {
  project.remove();
});

function sdk(...args) {
  return runInProject(project, 'bun', ['vendor/duvay/sdk/duvay-sdk.js', ...args]);
}

function readProject() {
  return JSON.parse(readFileSync(join(project.folder, 'duvay.project.json'), 'utf8'));
}

describe('duvay-sdk new', () => {
  test('makes the five files and records the pinned DuVay source', () => {
    const result = sdk('new', 'saved-banner', '--prefix', 'acme', '--commit', commit);

    expect(result.code).toBe(0);
    for (const extension of ['js', 'css', 'spec.md', 'test.js', 'demo.html']) {
      expect(existsSync(join(project.folder, 'ui', 'acme-saved-banner', `acme-saved-banner.${extension}`))).toBe(true);
    }
    const data = readProject();
    expect(data.prefix).toBe('acme');
    expect(data.duvay.commit).toBe(commit);
    expect(data.duvay.release).toMatch(/^\d\d\.\d\d\.(\d\d\.)?\d\d(-\d+)?$/);
    expect(data.duvay.checksum).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(data.components).toEqual([{ tag: 'acme-saved-banner', folder: 'ui/acme-saved-banner' }]);
    const code = readFileSync(join(project.folder, 'ui', 'acme-saved-banner', 'acme-saved-banner.js'), 'utf8');
    expect(code).toContain('class AcmeSavedBanner extends WElement');
    expect(code).toContain("from '../../vendor/duvay/sdk/runtime.js'");
    expect(code).not.toMatch(/__[A-Z]+__/);
  });

  test('accepts the full tag and another folder', () => {
    const result = sdk('new', 'acme-pill', '--prefix', 'acme', '--folder', 'parts/ui', '--commit', commit);

    expect(result.code).toBe(0);
    expect(readProject().components).toEqual([{ tag: 'acme-pill', folder: 'parts/ui/acme-pill' }]);
  });

  test('puts a second component next to the first one', () => {
    sdk('new', 'pill', '--prefix', 'acme', '--folder', 'widgets', '--commit', commit);

    sdk('new', 'notice');

    expect(readProject().components.map((entry) => entry.folder)).toEqual(['widgets/acme-pill', 'widgets/acme-notice']);
  });

  test('does not make a ui folder inside a project folder named ui', () => {
    const app = join(project.folder, 'ui');
    mkdirSync(app);
    renameSync(join(project.folder, 'vendor'), join(app, 'vendor'));
    writeFileSync(join(app, 'package.json'), '{ "private": true, "type": "module" }\n');

    const result = runInProject({ folder: app }, 'bun', ['vendor/duvay/sdk/duvay-sdk.js', 'new', 'pill', '--prefix', 'acme', '--commit', commit]);

    expect(result.code).toBe(0);
    expect(existsSync(join(app, 'acme-pill', 'acme-pill.js'))).toBe(true);
    expect(existsSync(join(app, 'ui'))).toBe(false);
  });

  test('loads the core and the project\'s copies in a new demo page', () => {
    sdk('copy', 'w-empty', '--prefix', 'acme', '--commit', commit);

    sdk('new', 'notice');

    const demo = readFileSync(join(project.folder, 'ui', 'acme-notice', 'acme-notice.demo.html'), 'utf8');
    expect(demo).toContain('<script type="module" src="../w-empty/w-empty.js"></script>');
    expect(demo).toContain('<script type="module" src="../../vendor/duvay/sdk/core.js"></script>');
    expect(demo).not.toContain('duvay-wc.js');
  });

  test.each([
    [['new', 'notice'], 'needs --prefix'],
    [['new', 'notice', '--prefix', 'w'], '2 to 8 lowercase letters'],
    [['new', 'notice', '--prefix', 'toolongprefix'], '2 to 8 lowercase letters'],
    [['new', 'Bad_Name', '--prefix', 'acme', '--commit', commit], 'lowercase words joined by hyphens'],
    [['new', 'notice', '--prefix', 'acme', '--commit', 'short'], 'not a git checkout'],
    [['new', 'notice', '--prefix', 'acme'], 'give its commit with --commit'],
    [['new', 'notice', '--prefix', 'acme', '--commit', commit, '--folder', '../out'], 'inside your project'],
    [['new', 'notice', '--prefix', 'acme', '--commit', commit, '--folder', 'vendor/duvay/src'], 'outside the DuVay source'],
    [['new'], 'Missing <name>'],
    [['new', 'notice', '--colour', 'red'], 'Unknown or incomplete option'],
    [['copy-all'], 'Usage:'],
  ])('refuses %j', (args, message) => {
    const result = sdk(...args);

    expect(result.code).toBe(2);
    expect(result.output).toContain(message);
    expect(existsSync(join(project.folder, 'duvay.project.json'))).toBe(false);
  });

  test('refuses a tag that already exists', () => {
    sdk('new', 'notice', '--prefix', 'acme', '--commit', commit);

    const result = sdk('new', 'notice');

    expect(result.code).toBe(2);
    expect(result.output).toContain('already in the project file');
  });

  test('refuses a DuVay source outside the project', () => {
    const other = createSdkProject();
    try {
      const result = runInProject(other, 'bun', [join(project.vendor, 'sdk', 'duvay-sdk.js'), 'new', 'notice', '--prefix', 'acme', '--commit', commit]);

      expect(result.code).toBe(2);
      expect(result.output).toContain('Keep the DuVay source inside your project');
    } finally {
      other.remove();
    }
  });
});
