import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '../..');
const workflow = (name) => Bun.YAML.parse(readFileSync(join(root, '.github/workflows', name), 'utf8'));
const stepText = (job) => job.steps.map((step) => `${step.run ?? ''} ${step.uses ?? ''}`).join('\n');
const runsVerify = (job) => job.steps.some((step) => /bun run verify/.test(step.run ?? ''));

describe('the workflow jobs install what they call', () => {
  test.each([
    ['ci.yml', 'quality'],
    ['publish.yml', 'quality'],
  ])('%s %s installs rustfmt before bun run verify', (file, name) => {
    const job = workflow(file).jobs[name];
    expect(runsVerify(job)).toBe(true);
    expect(stepText(job)).toContain('rustup toolchain install stable --profile minimal --component rustfmt');
  });

  test('the toolchain step comes before the verify step', () => {
    const steps = workflow('ci.yml').jobs.quality.steps;
    const install = steps.findIndex((step) => /--component rustfmt/.test(step.run ?? ''));
    const verify = steps.findIndex((step) => /bun run verify/.test(step.run ?? ''));
    expect(install).toBeGreaterThanOrEqual(0);
    expect(install).toBeLessThan(verify);
  });

  test.each(['ci.yml', 'publish.yml', 'pages.yml', 'site-deploy.yml'])('%s uses a fixed runner image', (file) => {
    for (const job of Object.values(workflow(file).jobs)) {
      expect(job['runs-on']).toBe('ubuntu-24.04');
    }
  });

  test('the release notes start from a tag chosen by date', () => {
    const steps = workflow('publish.yml').jobs['github-release'].steps;
    const create = steps.find((step) => step.name === 'Create or repair release').run;
    expect(create).toContain('sdk/release/previous-tag.mjs');
    expect(create).toContain('--notes-start-tag');
  });
});
