import { axeSource, expect, readEvents, recordEvents, test } from '../../vendor/duvay/sdk/testing.js';

test.use({ hasTouch: true, duvayOs: 'ios' });

test('uses every fixture', async ({ page, mount, setTheme, accessibilityErrors, duvayOs, project, componentServer }) => {
  await expect(await mount('<acme-usage></acme-usage>')).toBeAttached();
  await setTheme('light');
  await page.goto(componentServer.url(`/${duvayOs}`));
  await recordEvents(page, 'acme-usage', ['close']);
  const events = await readEvents(page, 'acme-usage');
  const errors = await accessibilityErrors({ ignore: ['region'], themes: ['dark'] });
  const tags = project.components.map((entry) => entry.tag);
  expect([events[0]?.type, errors[0]?.targets.join(' '), tags, axeSource.length]).toBeDefined();
});

test('refuses wrong fixture use', async ({ mount, setTheme }) => {
  // @ts-expect-error
  await mount(1);
  // @ts-expect-error
  await setTheme();
});
