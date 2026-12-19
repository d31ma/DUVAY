import { expect, test } from '../setup/component-test.js';

const BRAND_MOTION = '180ms';

async function loadScript(page, componentServer) {
  await page.addScriptTag({ url: componentServer.url('/src/duvay.js') });
}

function readState(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return {
      style: root.getAttribute('w-style'),
      os: root.getAttribute('w-os'),
      system: root.getAttribute('w-os-system'),
      motion: getComputedStyle(root).getPropertyValue('--w-motion-duration').trim(),
      accent: getComputedStyle(root).getPropertyValue('--w-accent-bg').trim(),
    };
  });
}

test('style is native by default and keeps the OS skin', async ({ mount, page, componentServer }) => {
  await mount('<span>x</span>');
  await page.evaluate(() => document.documentElement.setAttribute('w-os', 'ios'));
  await loadScript(page, componentServer);
  const state = await readState(page);
  expect(state.style).toBe('native');
  expect(state.os).toBe('ios');
  expect(state.motion).toBe('350ms');
});

test('style brand removes the OS skin and keeps the system name', async ({ mount, page, componentServer }) => {
  await mount('<span>x</span>');
  await page.evaluate(() => document.documentElement.setAttribute('w-os', 'ios'));
  await loadScript(page, componentServer);
  await page.evaluate(() => window.WStyle.set('brand'));
  const state = await readState(page);
  expect(state.style).toBe('brand');
  expect(state.os).toBe('');
  expect(state.system).toBe('ios');
  expect(state.motion).toBe(BRAND_MOTION);
});

test('style brand set in the page source applies at load', async ({ mount, page, componentServer }) => {
  await mount('<span>x</span>');
  await page.evaluate(() => {
    document.documentElement.setAttribute('w-os', 'windows');
    document.documentElement.setAttribute('w-style', 'brand');
  });
  await loadScript(page, componentServer);
  const state = await readState(page);
  expect(state.os).toBe('');
  expect(state.system).toBe('windows');
  expect(state.motion).toBe(BRAND_MOTION);
});

test('switching back to native restores the OS skin', async ({ mount, page, componentServer }) => {
  await mount('<span>x</span>');
  await page.evaluate(() => document.documentElement.setAttribute('w-os', 'macos'));
  await loadScript(page, componentServer);
  await page.evaluate(() => window.WStyle.set('brand'));
  await page.evaluate(() => window.WStyle.set('native'));
  const state = await readState(page);
  expect(state.style).toBe('native');
  expect(state.os).toBe('macos');
  expect(state.system).toBeNull();
});

test('an unknown style value falls back to native', async ({ mount, page, componentServer }) => {
  await mount('<span>x</span>');
  await loadScript(page, componentServer);
  const result = await page.evaluate(() => window.WStyle.set('neon'));
  expect(result).toBe('native');
  expect(await page.evaluate(() => window.WStyle.get())).toBe('native');
});

test('style never changes the accent colour or the radius scale', async ({ mount, page, componentServer }) => {
  await mount('<span>x</span>');
  await page.evaluate(() => document.documentElement.setAttribute('w-os', 'android'));
  await loadScript(page, componentServer);
  const read = () => page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return ['--w-accent-bg', '--w-radius-md', '--w-space-4', '--w-font-size-md'].map((n) => style.getPropertyValue(n).trim());
  });
  const native = await read();
  await page.evaluate(() => window.WStyle.set('brand'));
  expect(await read()).toEqual(native);
});
