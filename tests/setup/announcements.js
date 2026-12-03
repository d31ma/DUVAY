import { expect } from './component-test.js';

const POLL_TIMEOUT_MS = 10000;
const POLL_INTERVALS_MS = [50, 100, 250, 500];

/* Checks what a test page heard from the live region (`window.__announcements`).
 *
 * It first waits, up to ten seconds, until the list equals `expected`. A busy
 * machine delays the page's timers, so a fixed wait is too short there. Then
 * it waits `settleMs` more and checks the list again, so a second or a wrong
 * announcement that comes later still fails the test. The final check is the
 * same `toEqual` as before, and `settleMs` is the old fixed wait, so the test
 * looks at least as long as it did. An empty `expected` still waits the whole
 * `settleMs`: nothing may be heard. */
export async function expectAnnouncements(page, expected, settleMs) {
  await expect
    .poll(() => page.evaluate(() => window.__announcements), { timeout: POLL_TIMEOUT_MS, intervals: POLL_INTERVALS_MS })
    .toEqual(expected);
  await page.waitForTimeout(settleMs);
  expect(await page.evaluate(() => window.__announcements)).toEqual(expected);
}
