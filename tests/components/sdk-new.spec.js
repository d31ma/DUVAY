import { expect, test } from '../setup/component-test.js';
import { createSdkProject, runInProject, runPlaywright } from '../setup/sdk-project.js';

test.skip(({ duvayOs }) => Boolean(duvayOs), 'the SDK tool does not depend on the skin');

test('a component made by duvay-sdk new passes its tests with no edit', async () => {
  const project = createSdkProject();
  try {
    const made = runInProject(project, 'bun', ['vendor/duvay/sdk/duvay-sdk.js', 'new', 'saved-banner', '--prefix', 'acme', '--commit', 'a'.repeat(40)]);
    expect(made.output).toContain('Made <acme-saved-banner>');

    const result = runPlaywright(project);

    expect(result.output).toContain('3 passed');
    expect(result.code).toBe(0);
  } finally {
    project.remove();
  }
});
