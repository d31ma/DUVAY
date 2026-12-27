import { expect, test } from '../setup/component-test.js';

/* Android's smallest touch target is 48 CSS px; the other skins keep 44.
 * The two size tests and the text test are about the Android skin, so they run
 * in the `android` project only. The guard runs in `web` and `ios` and fails if
 * the Android size leaks out of the skin. */

const ANDROID_MIN = 48;
const OTHER_MIN = 44;

/* Accepted faults, each waiting for its own work item. A list may only shrink:
 * an entry that stops failing is reported as stale. The calendar and picker
 * cells sit in seven-column grids or on a clock face, and the two sliders draw
 * their track with their own height, so each needs a layout change. */
const KNOWN_SMALL = [
  'w-calendar: button.w-calendar-day-button',
  'w-calendar-monthly: button.w-calendar-day-button',
  'w-calendar-weekly: button in .w-calendar-day-header',
  'w-color-picker: div.w-color-picker-slider',
  'w-date-picker: button.w-date-picker-day',
  'w-date-picker-month: button.w-date-picker-day',
  'w-date-range-picker: button.w-date-picker-day',
  'w-range-slider: input.w-range-slider-input',
  'w-time-picker: button.w-time-picker-clock-item',
  'w-time-picker-clock: button.w-time-picker-clock-item',
];

/* The hour labels of the three calendar time views are cut at 200%. */
const KNOWN_CUT = [
  'w-calendar-category: w-calendar-time-label',
  'w-calendar-daily: w-calendar-time-label',
  'w-calendar-weekly: w-calendar-time-label',
];

/* A phone: coarse pointer, touch, narrow. */
test.use({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });

const CONFIGURED = ' label="Label" placeholder="Placeholder" title="Title" text="Text"'
  + ' value="1" aria-label="Accessible name" alt="Alt text"';

function measureControls(minimum) {
  const selector = [
    'button', 'input:not([type="hidden"])', 'select', 'textarea', 'summary', 'a[href]',
    '[role="button"]', '[role="checkbox"]', '[role="switch"]', '[role="radio"]',
    '[role="tab"]', '[role="slider"]', '[role="menuitem"]', '[role="option"]',
    '[role="combobox"]',
  ].join(',');
  const hitBox = (element) => {
    const boxes = [element, ...(element.labels || [])].map((node) => node.getBoundingClientRect());
    return {
      width: Math.max(...boxes.map((box) => box.width)),
      height: Math.max(...boxes.map((box) => box.height)),
    };
  };
  const shown = (element) => {
    const box = element.getBoundingClientRect();
    return element.checkVisibility({ opacityProperty: false, visibilityProperty: true })
      && box.width > 1 && box.height > 1;
  };
  return [...document.querySelectorAll('#root ' + selector.split(',').join(', #root '))]
    .filter((element) => !element.disabled && shown(element))
    .map((element) => ({
      name: element.tagName.toLowerCase() + (element.classList[0]
        ? `.${element.classList[0]}`
        : ` in .${element.parentElement.classList[0]}`),
      ...hitBox(element),
    }))
    .filter((control) => control.width < minimum - 0.5 || control.height < minimum - 0.5)
    .map((control) => ({
      key: control.name,
      detail: `${Math.round(control.width)}x${Math.round(control.height)}`,
    }));
}

function findCutText() {
  const cuts = (value) => value === 'hidden' || value === 'clip';
  const cutBy = (element, box) => {
    for (let node = element; node && node.id !== 'root'; node = node.parentElement) {
      const style = getComputedStyle(node);
      const frame = node.getBoundingClientRect();
      if (frame.width <= 1 || frame.height <= 1) return null;
      if (cuts(style.overflowX) && (box.left < frame.left - 1 || box.right > frame.right + 1)) return node;
      if (cuts(style.overflowY) && (box.top < frame.top - 1 || box.bottom > frame.bottom + 1)) return node;
    }
    return null;
  };
  const found = [];
  const walker = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const owner = text.parentElement;
    if (!text.textContent.trim() || !owner.checkVisibility({ visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    const frame = cutBy(owner, range.getBoundingClientRect());
    if (frame) {
      found.push({
        key: owner.classList[0] || owner.tagName,
        detail: `cut by ${frame.classList[0] || frame.tagName}`,
      });
    }
  }
  return found;
}

async function scanEveryElement(page, mount, scan, argument) {
  const tags = await page.evaluate(() => window.__wTags);
  expect(tags.length).toBeGreaterThan(100);
  const faults = [];
  for (const tag of tags) {
    await mount(`<${tag}${CONFIGURED}>Body text</${tag}>`);
    await page.evaluate(() => document.getAnimations()
      .filter((animation) => animation.effect.getComputedTiming().endTime !== Infinity)
      .forEach((animation) => animation.finish()));
    const found = await page.evaluate(scan, argument);
    faults.push(...found.map(({ key, detail }) => ({ key: `${tag}: ${key}`, detail })));
  }
  return faults;
}

function expectOnlyKnown(faults, known) {
  const added = faults.filter((fault) => !known.includes(fault.key))
    .map((fault) => `${fault.key} ${fault.detail}`);
  expect(added, `${added.length} new faults:\n${added.join('\n')}`).toEqual([]);
  const stale = known.filter((key) => !faults.some((fault) => fault.key === key));
  expect(stale, `these no longer fail, delete them from the list:\n${stale.join('\n')}`).toEqual([]);
}

test.describe('Android skin', () => {
  test.beforeEach(({ duvayOs }) => {
    test.skip(duvayOs !== 'android', 'Android skin only');
  });

  test('every control is at least 48 by 48', async ({ page, mount }) => {
    test.setTimeout(180000);
    const faults = await scanEveryElement(page, mount, measureControls, ANDROID_MIN);
    expectOnlyKnown(faults, KNOWN_SMALL);
  });

  test('a compact subtree keeps 48 on touch', async ({ page, mount }) => {
    await mount('<div w-density="compact"><w-btn>Save</w-btn></div>');
    expect(await page.evaluate(measureControls, ANDROID_MIN)).toEqual([]);
  });

  test('a larger size is not made smaller', async ({ page, mount }) => {
    await mount('<input class="w-input w-input--xl" aria-label="Name">'
      + '<button class="w-tab w-tab--x-large">One</button>'
      + '<button class="w-tab w-tab--stacked">Two</button>');
    const heights = await page.locator('#root > *').evaluateAll((elements) => elements
      .map((element) => parseFloat(getComputedStyle(element).minHeight)));
    expect(heights).toEqual([56, 60, 72]);
  });

  test('the date picker title stays inside its box at 200 percent', async ({ page, mount }) => {
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await mount('<w-date-picker value="2026-09-26"></w-date-picker>');
    const spill = await page.locator('#root .w-date-picker-title').evaluate((title) => {
      const range = document.createRange();
      range.selectNodeContents(title);
      const text = range.getBoundingClientRect();
      const box = title.getBoundingClientRect();
      return Math.max(box.left - text.left, text.right - box.right);
    });
    expect(spill).toBeLessThanOrEqual(1);
  });

  test('no text is cut at 200 percent', async ({ page, mount }) => {
    test.setTimeout(180000);
    /* A calendar with no date shows today's week, and its title is longer in the
     * week that crosses a year. A fixed day gives one result every day. */
    await page.clock.setFixedTime(new Date('2026-09-16T12:00:00'));
    const fontSize = () => page.locator('#root button')
      .evaluate((button) => parseFloat(getComputedStyle(button).fontSize));
    await mount('<w-btn>Save</w-btn>');
    const before = await fontSize();
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    expect(await fontSize()).toBeGreaterThanOrEqual(before * 1.9);
    expectOnlyKnown(await scanEveryElement(page, mount, findCutText), KNOWN_CUT);
  });
});

test.describe('other skins', () => {
  test.beforeEach(({ duvayOs }) => {
    test.skip(duvayOs !== '' && duvayOs !== 'ios', 'guard runs in web and ios');
  });

  test('the touch size stays 44', async ({ page, mount }) => {
    await mount('<w-btn>Save</w-btn><w-icon-btn aria-label="Close">x</w-icon-btn>');
    const token = await page.evaluate(() => getComputedStyle(document.documentElement)
      .getPropertyValue('--w-touch-min').trim());
    expect(token).toBe('2.75rem');
    expect(await page.evaluate(measureControls, OTHER_MIN)).toEqual([]);
    const height = await page.locator('button').first()
      .evaluate((button) => button.getBoundingClientRect().height);
    expect(Math.round(height)).toBe(OTHER_MIN);
  });
});
