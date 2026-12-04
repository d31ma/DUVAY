import { expect } from './component-test.js';

export async function expectAnnouncements(page, expected, settleMs) {
  const timeoutMs = 10000;
  const intervalsMs = [50, 100, 250, 500];
  await expect
    .poll(() => page.evaluate(() => window.__announcements), {
      timeout: timeoutMs,
      intervals: intervalsMs,
      message: 'the announcements never became the expected list',
    })
    .toEqual(expected);
  await page.waitForTimeout(settleMs);
  expect(await page.evaluate(() => window.__announcements), 'the announcements changed after they settled').toEqual(expected);
}
