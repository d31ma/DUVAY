import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repositoryRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

export function createSdkProject() {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'duvay-sdk-')));
  const vendor = join(folder, 'vendor', 'duvay');
  mkdirSync(vendor, { recursive: true });
  for (const part of ['src', 'sdk', 'tests', 'package.json']) {
    cpSync(join(repositoryRoot, part), join(vendor, part), { recursive: true });
  }
  symlinkSync(join(repositoryRoot, 'website', 'node_modules'), join(folder, 'node_modules'), 'dir');
  writeFileSync(join(folder, 'package.json'), '{ "name": "sdk-app", "private": true, "type": "module" }\n');
  return {
    folder,
    vendor,
    remove: () => rmSync(folder, { recursive: true, force: true }),
  };
}

export function cleanEnvironment(extra = {}) {
  const inherited = Object.entries(process.env).filter(([name]) => !/^(PW_|PLAYWRIGHT_TEST|TEST_(WORKER|PARALLEL)_INDEX|FORCE_COLOR|DUVAY_COVERAGE)/.test(name));
  return { ...Object.fromEntries(inherited), ...extra };
}

export function runInProject(project, command, args) {
  const result = spawnSync(command, args, { cwd: project.folder, env: cleanEnvironment(), encoding: 'utf8' });
  return { code: result.status, output: `${result.stdout}${result.stderr}` };
}

export function runPlaywright(project) {
  const cli = join(realpathSync(join(repositoryRoot, 'website', 'node_modules')), '@playwright', 'test', 'cli.js');
  const config = join(project.vendor, 'sdk', 'testing', 'playwright.config.js');
  return runInProject(project, 'node', [cli, 'test', '-c', config]);
}
