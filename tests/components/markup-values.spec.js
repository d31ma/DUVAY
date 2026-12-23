import { expect, test } from '../setup/component-test.js';

// Every value below reaches an attribute or an element of the template.
// It must come out as text, never as a new element or attribute.
const HOSTILE = [
  '"><img id="injected">',
  '#"><img id="injected">',
  '1" data-injected="yes',
  '"><img/id=injected>',
  '<img id="injected">',
];

const EVENTS = [{ name: 'Visit', start: '2026-01-05 10:00', end: '2026-01-05 11:00' }];
const WEEK = `<w-calendar id="host" type="week" value="2026-01-05"></w-calendar>`;
const json = (value) => JSON.stringify(value);

/** `give` turns the hostile value into the attribute or property value. */
function cases(place, html, sink, names, extra = {}) {
  return names.map((name) => ({ place, html, sink, name, ...extra }));
}

const one = (tag, attributes = '') => `<${tag} id="host" ${attributes}>Text</${tag}>`;
const SIZES = ['width', 'height', 'max-width', 'max-height', 'min-width', 'min-height'];

const CASES = [
  ...cases('app-bar-title', one('w-app-bar-title'), '.w-app-bar-title', ['color']),
  ...cases('aspect-ratio', one('w-aspect-ratio'), '.w-aspect-ratio', SIZES),
  ...cases('avatar', one('w-avatar'), '.w-avatar', ['rounded', 'density', 'elevation']),
  ...cases('badge inline', one('w-badge', 'inline content="1"'), '.w-badge', ['rounded']),
  ...cases('badge wrapped', one('w-badge', 'content="1"'), '.w-badge-content', ['rounded']),
  ...cases('banner', one('w-banner'), '.w-banner', ['bg-color']),
  ...cases('icon-btn', one('w-icon-btn', 'icon="x"'), '.w-icon-btn', ['icon-size', 'icon-color', 'rotate', 'opacity']),
  ...cases('icon-btn tables', one('w-icon-btn', 'icon="x" size="large"'), '.w-icon-btn', ['sizes', 'icon-sizes'],
    { give: (value) => 'large|' + value }),
  ...cases('calendar week', WEEK, '.w-calendar-schedule', ['interval-highlight']),
  ...cases('calendar category', WEEK.replace('week', 'category'), '.w-calendar-category', ['interval-highlight'],
    { data: { events: EVENTS.map((event) => ({ ...event, category: 'A' })) } }),
  ...cases('calendar events', WEEK, '.w-calendar-event', ['event-color', 'event-text-color'], { data: { events: EVENTS } }),
  // `event-color` names the key of each event that holds its colour.
  ...cases('calendar events[] color', WEEK.replace('type', 'event-color="shade" type'), '.w-calendar-event', ['events'],
    { give: (value) => json([{ ...EVENTS[0], shade: value }]) }),
  ...cases('calendar events[] text color', WEEK.replace('type', 'event-text-color="ink" type'), '.w-calendar-event', ['events'],
    { give: (value) => json([{ ...EVENTS[0], ink: value }]) }),
  ...cases('empty', one('w-empty'), '.w-empty', ['size', 'text-width', 'color', 'bg-color']),
  ...cases('file-input', one('w-file-input'), '.w-file-input', ['density']),
  ...cases('file-upload', one('w-file-upload'), '.w-file-upload-dropzone', ['density', 'icon']),
  ...cases('file-upload-dropzone', one('w-file-upload-dropzone'), '.w-file-upload-dropzone', ['density', 'icon']),
  ...cases('footer', one('w-footer'), 'footer', ['rounded', 'height', 'color']),
  ...cases('icon', one('w-icon', 'name="x"'), '.w-icon', ['color']),
  ...cases('img', one('w-img'), '.w-img', ['rounded', ...SIZES, 'color']),
  ...cases('infinite-scroll', one('w-infinite-scroll'), '.w-infinite-scroll', ['color']),
  ...cases('list-item', one('w-list-item'), '.w-list-item', ['lines', 'density']),
  ...cases('pagination', one('w-pagination', 'length="3"'), '.w-page-item', ['density', 'variant']),
  ...cases('skeleton', '<w-skeleton id="host"></w-skeleton>', '.w-skeleton-loader', ['width', 'height', 'color']),
  ...cases('snackbar gap', one('w-snackbar', 'model-value'), '.w-snackbar', ['queue-gap']),
  ...cases('snackbar collapsed width', one('w-snackbar', 'model-value'), '.w-snackbar', ['collapsed'],
    { give: (value) => json({ width: value }) }),
  ...cases('snackbar collapsed height', one('w-snackbar', 'model-value'), '.w-snackbar', ['collapsed'],
    { give: (value) => json({ height: value }) }),
  ...cases('sparkline', '<w-sparkline id="host" values="1,2,3"></w-sparkline>', 'linearGradient', ['gradient']),
  ...cases('speed-dial', one('w-speed-dial'), '.w-speed-dial', ['location']),
  ...cases('system-bar', one('w-system-bar'), '.w-system-bar', ['rounded', 'height', 'color']),
  ...['w-text-field', 'w-textarea', 'w-mask-input'].flatMap((tag) => [
    ...cases(tag, one(tag), '.w-text-field-counter', ['counter']),
    ...cases(tag, one(tag, 'counter'), '.w-text-field-counter', ['maxlength']),
  ]),
  ...cases('timeline', one('w-timeline'), '.w-timeline',
    ['line-color', 'line-thickness', 'line-inset', 'dot-color', 'icon-color', 'size']),
  ...cases('timeline-item', one('w-timeline-item'), '.w-timeline-dot', ['dot-color', 'icon-color', 'size']),
];

async function apply(page, item, value) {
  return page.locator('#host').evaluate((host, [name, next, data, sink]) => {
    Object.assign(host, data);
    host.setAttribute(name, next);
    return {
      injected: document.querySelectorAll('#injected, [data-injected]').length,
      rendered: host.matches(sink) || host.querySelector(sink) !== null,
    };
  }, [item.name, item.give ? item.give(value) : value, item.data ?? {}, item.sink]);
}

for (const item of CASES) {
  test(`${item.place} ${item.name} cannot add markup`, async ({ mount, page }) => {
    await mount(item.html);

    for (const value of HOSTILE) {
      const found = await apply(page, item, value);
      expect(found, JSON.stringify(value)).toEqual({ injected: 0, rendered: true });
    }
  });
}

// A dollar sign has a meaning in String.replace; the icon colour must keep it.
test('icon color keeps dollar signs as text', async ({ mount, page }) => {
  await mount('<w-icon id="host" name="x"></w-icon>');
  const style = await page.locator('#host').evaluate((host) => {
    host.setAttribute('color', "$'$`$&");
    return host.querySelector('.w-icon').getAttribute('style');
  });
  expect(style).toBe("color: $'$`$&");
});
