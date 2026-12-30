import { expect, test } from '../setup/component-test.js';

/* Days and month arrows are drawn smaller than the touch size. These tests
 * touch beside them and ask which control answered. Nothing drawn may change. */
test.use({ hasTouch: true });

const PICKER = '<w-date-picker value="2026-12-02"></w-date-picker>';
const DAY = '[data-date="2026-12-15"]';
const PROBE_REACH = 30;

async function recordPresses(page) {
  await page.evaluate(() => {
    document.addEventListener('click', (event) => {
      const button = event.target.closest?.('button');
      if (!button) return;
      const { date, calendarNav, eventDate, moreDate } = button.dataset;
      window.pressed = date ?? calendarNav ?? (eventDate && `event ${eventDate}`)
        ?? (moreDate && `more ${moreDate}`) ?? button.className;
    }, true);
  });
}

async function mountRecorded(mount, page, width, html) {
  await page.setViewportSize({ width, height: 800 });
  await mount(html);
  await recordPresses(page);
}

/* A touch on exactly this point. A real tap in the test browser is moved to the
 * closest button, so it cannot measure an area. */
async function pressedAt(page, x, y) {
  return page.evaluate(([clientX, clientY]) => {
    window.pressed = 'nothing';
    document.elementFromPoint(clientX, clientY)?.dispatchEvent(new PointerEvent('click', {
      bubbles: true, cancelable: true, composed: true, pointerType: 'touch', clientX, clientY,
    }));
    return window.pressed;
  }, [x, y]);
}

async function centreOf(page, selector) {
  const box = await page.locator(selector).boundingBox();
  return { ...box, midX: box.x + box.width / 2, midY: box.y + box.height / 2 };
}

/* How many pixels, on a line through a centre, a touch gives to one day. */
async function pixelsOf(page, date, centre, [stepX, stepY]) {
  const answers = [];
  for (let offset = -PROBE_REACH; offset <= PROBE_REACH; offset += 1) {
    answers.push(await pressedAt(page, centre.midX + offset * stepX, centre.midY + offset * stepY));
  }
  return answers.filter((answer) => answer === date).length;
}

/* The four points just inside the sides of an area around a centre. */
function edges(centre, width, height, inset) {
  return [
    [centre.midX - width / 2 + inset, centre.midY],
    [centre.midX + width / 2 - inset, centre.midY],
    [centre.midX, centre.midY - height / 2 + inset],
    [centre.midX, centre.midY + height / 2 - inset],
  ];
}

for (const [width, across] of [[320, 34], [360, 40], [375, 42], [390, 44], [1280, 44]]) {
  test(`w-date-picker: at ${width}px a day takes a touch over ${across} by 44px`, async ({ mount, page }) => {
    await mountRecorded(mount, page, width, PICKER);
    const day = await centreOf(page, DAY);

    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);

    // A touch exactly on the far edge of the area can add one pixel.
    expect([across, across + 1]).toContain(await pixelsOf(page, '2026-12-15', day, [1, 0]));
    expect([44, 45]).toContain(await pixelsOf(page, '2026-12-15', day, [0, 1]));
  });
}

test('w-date-picker: a real tap between two days selects one of them', async ({ mount, page }) => {
  await mountRecorded(mount, page, 390, PICKER);
  const day = await centreOf(page, DAY);

  await page.evaluate(() => { window.pressed = 'nothing'; });
  await page.touchscreen.tap(day.midX + 20, day.midY);

  expect(await page.evaluate(() => window.pressed)).toBe('2026-12-15');
});

test('w-date-picker: the first and last day of a week also take touches beside the grid', async ({ mount, page }) => {
  await mountRecorded(mount, page, 320, PICKER);
  const sunday = await centreOf(page, '[data-date="2026-12-13"]');
  const saturday = await centreOf(page, '[data-date="2026-12-19"]');

  expect(await pressedAt(page, sunday.midX - 20, sunday.midY)).toBe('2026-12-13');
  expect(await pressedAt(page, saturday.midX + 20, saturday.midY)).toBe('2026-12-19');
});

test('w-date-picker: the larger areas never take a touch on another day', async ({ mount, page }) => {
  await mountRecorded(mount, page, 320, PICKER);

  for (let number = 1; number <= 31; number += 1) {
    const date = `2026-12-${String(number).padStart(2, '0')}`;
    const day = await centreOf(page, `[data-date="${date}"]`);
    expect(await pressedAt(page, day.x + 2, day.midY)).toBe(date);
    expect(await pressedAt(page, day.x + day.width - 2, day.midY)).toBe(date);
  }
});

test('w-date-picker: a mouse beside a day, or a finger on an empty place, selects nothing', async ({ mount, page }) => {
  await mountRecorded(mount, page, 390, PICKER);
  const day = await centreOf(page, DAY);
  const first = await centreOf(page, '[data-date="2026-12-01"]');

  await page.evaluate(() => { window.pressed = 'nothing'; });
  await page.mouse.click(day.midX + 20, day.midY);
  expect(await page.evaluate(() => window.pressed)).toBe('nothing');
  expect(await pressedAt(page, first.midX - 44, first.midY)).toBe('nothing');
});

for (const width of [320, 1280]) {
  test(`w-date-picker: at ${width}px a month arrow takes a touch over 44 by 44px`, async ({ mount, page }) => {
    await mountRecorded(mount, page, width, PICKER);

    for (const side of ['prev', 'next']) {
      const arrow = await centreOf(page, `.w-date-picker-nav--${side}`);
      for (const [x, y] of edges(arrow, 44, 44, 0.5)) {
        expect(await pressedAt(page, x, y), `${side} at ${x},${y}`).toContain(`nav--${side}`);
      }
    }
  });
}

test('w-date-picker: modal arrows stand close, so their areas meet without overlap', async ({ mount, page }) => {
  await mountRecorded(mount, page, 390, '<w-date-picker value="2026-12-02" control-variant="modal"></w-date-picker>');
  const prev = await centreOf(page, '.w-date-picker-nav--prev');

  // The arrows stand 4px apart, so the two areas meet 18px from each centre.
  expect(await pressedAt(page, prev.midX + 17, prev.midY)).toContain('nav--prev');
  expect(await pressedAt(page, prev.midX + 19, prev.midY)).toContain('nav--next');
});

const event = (day, hour) => ({ name: `Task ${hour}`, start: `2026-12-${day} ${hour}:00`, end: `2026-12-${day} ${hour}:30` });
const calendar = (events) => `<w-calendar value="2026-12-02" now="2026-12-20 10:00" events='${JSON.stringify(events)}'></w-calendar>`;

/* The area starts at the cell's left edge and ends where the first event starts. */
const dayArea = (button) => ({ midX: button.x - 4 + 22, midY: button.y - 12 + 22 });

for (const width of [320, 1280]) {
  test(`w-calendar: at ${width}px a day number takes a touch over 44 by 44px`, async ({ mount, page }) => {
    await mountRecorded(mount, page, width, calendar([event('15', '09')]));

    for (const date of ['2026-12-01', '2026-12-13', '2026-12-15']) {
      const area = dayArea(await centreOf(page, `.w-calendar-day-button[data-date="${date}"]`));
      // A hit test rounds a point to a whole pixel, so the probes stand 1px in from each side.
      for (const [x, y] of edges(area, 44, 44, 1)) {
        expect(await pressedAt(page, x, y), `${date} at ${x},${y}`).toBe(date);
      }
    }
    const first = await centreOf(page, '[data-date-cell="2026-12-15"] .w-calendar-event');
    expect(await pressedAt(page, first.midX, first.y + 0.5)).toBe('event 2026-12-15');
  });

  test(`w-calendar: at ${width}px a month arrow takes a touch over 44 by 44px`, async ({ mount, page }) => {
    await mountRecorded(mount, page, width, calendar([]));

    for (const [side, start] of [['prev', -11], ['next', -1]]) {
      const arrow = await centreOf(page, `[data-calendar-nav="${side}"]`);
      const area = { midX: arrow.x + start + 22, midY: arrow.midY };
      for (const [x, y] of edges(area, 44, 44, 0.5)) {
        expect(await pressedAt(page, x, y), `${side} at ${x},${y}`).toBe(side);
      }
    }
    const today = await centreOf(page, '[data-calendar-nav="today"]');
    expect(await pressedAt(page, today.x + 0.5, today.midY)).toBe('today');
    expect(await pressedAt(page, today.x + today.width - 0.5, today.midY)).toBe('today');
  });
}

test('w-calendar: a full day above keeps the touches on its last event', async ({ mount, page }) => {
  const full = ['08', '09', '10', '11', '12', '13'].map((hour) => event('08', hour));
  await mountRecorded(mount, page, 1280, calendar(full));
  const last = await centreOf(page, '[data-date-cell="2026-12-08"] .w-calendar-day-events > :last-child');

  expect(await pressedAt(page, last.x + 2, last.y + last.height - 0.5)).toMatch(/2026-12-08$/);
});

test.describe('with a mouse', () => {
  test.use({ hasTouch: false });

  test('the rows of a date picker keep their place', async ({ mount, page }) => {
    await mount(PICKER);
    const upper = await centreOf(page, '[data-date="2026-12-08"]');
    const lower = await centreOf(page, DAY);

    expect(lower.y - upper.y).toBe(38);
  });

  test('a month arrow keeps its drawn size', async ({ mount, page }) => {
    await mount(PICKER);
    const arrow = await centreOf(page, '.w-date-picker-nav--prev');

    const found = await page.evaluate(([x, y]) => document.elementFromPoint(x, y).className, [arrow.x - 3, arrow.midY]);
    expect(found).not.toContain('nav--prev');
  });
});
