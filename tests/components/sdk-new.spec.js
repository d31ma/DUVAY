import { expect, test } from '../setup/component-test.js';
import { createSdkApp } from '../setup/sdk-app.js';

test.skip(({ duvayOs }) => Boolean(duvayOs), 'the SDK tool does not depend on the skin');

test('a component made by duvay-sdk new passes check with no edit, and check fails when a test fails', async () => {
  const app = createSdkApp();
  try {
    const made = app.sdk('new', 'saved-banner', '--prefix', 'acme', '--commit', 'a'.repeat(40));
    expect(made.output).toContain('Made <acme-saved-banner>');

    const passed = app.sdk('check');
    expect(passed.output).toContain('3 passed');
    expect(passed.output).toContain('duvay-sdk check: PASS');
    expect(passed.code).toBe(0);

    app.replace('ui/acme-saved-banner/acme-saved-banner.test.js', "toContainText('Saved')", "toContainText('Deleted')");
    const failed = app.sdk('check');
    expect(failed.output).toContain('1 failed');
    expect(failed.output).toContain('h  component tests: FAIL');
    expect(failed.output).toContain('duvay-sdk check: FAIL (h)');
    expect(failed.code).toBe(1);
  } finally {
    app.remove();
  }
});
