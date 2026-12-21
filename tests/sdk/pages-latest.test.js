import { describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dir, '../..');
const workflow = (name) => readFileSync(join(root, '.github/workflows', name), 'utf8');
const stageBlock = () => Bun.YAML.parse(workflow('pages.yml')).jobs.build.steps.find((step) => step.name === 'Stage immutable and latest assets').run;

const workspace = () => {
  const folder = mkdtempSync(join(tmpdir(), 'duvay-pages-'));
  cpSync(join(root, 'sdk/release'), join(folder, 'tooling/sdk/release'), { recursive: true });
  mkdirSync(join(folder, 'source/dist'), { recursive: true });
  mkdirSync(join(folder, 'site'), { recursive: true });
  writeFileSync(join(folder, 'source/dist/duvay.css'), 'a{}');
  return folder;
};

const stage = (folder, version) =>
  spawnSync('bash', ['-c', stageBlock()], {
    cwd: folder,
    env: { ...process.env, VERSION: version, SOURCE_SHA: version, GITHUB_REPOSITORY: 'd31ma/DUVAY' },
    encoding: 'utf8',
  });

const latestAfter = (versions) => {
  const folder = workspace();
  const statuses = versions.map((version) => stage(folder, version).status);
  return [statuses, readFileSync(join(folder, 'site/latest/.version'), 'utf8').trim()];
};

describe('the latest folder of the Pages workflow', () => {
  test.each([
    [['26.35.01-1', '26.46.03', '26.12.03.07'], '26.12.03.07'],
    [['26.12.03.07', '26.46.03'], '26.12.03.07'],
    [['26.46.03', '26.12.03.07', '26.12.03.07-1'], '26.12.03.07-1'],
    [['26.12.04.01', '26.12.03.07'], '26.12.04.01'],
    [['26.46.03', '26.24.12'], '26.46.03'],
  ])('after %p is %s', (versions, latest) => {
    expect(latestAfter(versions)).toEqual([versions.map(() => 0), latest]);
  });
});

describe('the release workflows', () => {
  test.each(['publish.yml', 'pages.yml', 'site-deploy.yml'])('%s uses the shared release name rule', (name) => {
    expect(workflow(name)).toContain('sdk/release/release-name.mjs');
    expect(workflow(name)).not.toContain('sort -V');
    expect(workflow(name)).not.toContain('[0-9]{2}\\.[0-9]{2}\\.[0-9]{2}');
  });
});
