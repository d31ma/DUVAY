import { expect, test } from '../setup/component-test.js';

const HOSTILE = [
  '1; --injected: yes',
  '1; quotes: none',
  'x); --injected: yes; --y: (',
  '1"><img id="injected">',
];

const PANELS = '<w-resizable-panel></w-resizable-panel><w-resizable-panel></w-resizable-panel>';
const SLIDE = '<w-carousel-item></w-carousel-item>';
const OPEN = 'open model-value="true"';
const PICTURE = 'src="/missing.png"';
const ROWS = `items='[{"title":"a","value":"a","children":[{"title":"b","value":"b"}]}]' open-all`;
const LINE = 'value="1,2,3"';

const PLACES = [
  ['w-alert', ['icon-size'], 'text="a" type="info"'],
  ['w-app-bar-title', ['color']],
  ['w-aspect-ratio', ['ratio', 'aspect-ratio']],
  ['w-bottom-sheet', ['scrim', 'z-index', 'width', 'height', 'min-width', 'max-width'], OPEN],
  ['w-carousel', ['height', 'color'], '', SLIDE],
  ['w-carousel-item', ['aspect-ratio', 'gradient'], PICTURE],
  ['w-class-icon', ['size'], 'name="a"'],
  ['w-color-picker', ['canvas-height', 'dot-size', 'swatches-max-height']],
  ['w-date-picker-controls', ['control-height']],
  ['w-dialog', ['origin', 'z-index', 'offset', 'viewport-margin', 'opacity'], OPEN],
  ['w-divider', ['thickness', 'length', 'content-offset'], '', 'a'],
  ['w-fab', ['order'], 'icon="a"'],
  ['w-file-upload', ['open-delay', 'close-delay', 'opacity']],
  ['w-file-upload-dropzone', ['open-delay', 'close-delay', 'opacity']],
  ['w-icon', ['size', 'opacity', 'color'], 'name="star"'],
  ['w-img', ['aspect-ratio', 'position', 'gradient'], `${PICTURE} eager`],
  ['w-infinite-scroll', ['height'], '', 'a'],
  ['w-layout-item', ['size']],
  ['w-lazy', ['height', 'min-height']],
  ['w-ligature-icon', ['size'], 'name="a"'],
  ['w-list', ['indent', 'prepend-gap'], '', 'a'],
  ['w-list-item', ['prepend-gap'], 'title="a"'],
  ['w-list-item-subtitle', ['opacity'], '', 'a'],
  ['w-menu', ['viewport-margin', 'offset', 'z-index', 'origin', 'opacity', 'scrim'], OPEN, 'a'],
  ['w-overlay', ['scrim', 'z-index', 'width', 'height', 'min-width', 'max-width'], OPEN, 'a'],
  ['w-parallax', ['height'], PICTURE],
  ['w-resizable', [], '', PANELS],
  ['w-resizable-panel', ['size', 'min']],
  ['w-responsive', ['aspect-ratio']],
  ['w-scroll-area', ['height']],
  ['w-snackbar', ['opacity', 'z-index', 'color', 'queue-index', 'timer-color', 'timer'], `${OPEN} text="a" duration="60000" timer="true"`],
  ['w-sparkline', ['color', 'auto-draw-easing'], `${LINE} auto-draw`],
  ['w-speed-dial', ['z-index', 'opacity', 'scrim'], `${OPEN} scrim="black"`],
  ['w-svg-icon', ['size']],
  ['w-tab', ['size'], 'label="a"'],
  ['w-table', ['height']],
  ['w-tabs', ['inset-padding', 'inset-radius'], 'items="a,b" inset'],
  ['w-text-field', ['color']],
  ['w-time-picker', ['width', 'color']],
  ['w-timeline-item', ['line-inset']],
  ['w-toolbar', ['extension-height'], 'extended'],
  ['w-tooltip', ['z-index', 'origin', 'opacity', 'viewport-margin', 'offset', 'color', 'scrim'], `${OPEN} text="a"`, 'a'],
  ['w-treeview', ['color', 'selected-color', 'indent', 'prepend-gap', 'indent-lines-color', 'indent-lines-opacity'], ROWS],
  ['w-treeview-item', ['prepend-gap'], 'title="a"'],
  ['w-virtual-scroll', ['height'], 'items="a,b"'],
  ['w-window', ['height'], '', '<w-window-item>a</w-window-item>'],
];

const RESIZE_PLACES = ['size', 'min'];

async function injections(page) {
  return page.evaluate(() => ({
    declarations: Array.from(document.querySelectorAll('[style]')).filter((element) => element.style.getPropertyValue('--injected') || element.style.getPropertyValue('quotes')).length,
    markup: document.querySelectorAll('#injected').length,
  }));
}

for (const [tag, attributes, fixed = '', inner = ''] of PLACES) {
  for (const attribute of attributes) {
    test(`${tag} ${attribute} cannot add a style declaration or markup`, async ({ mount, page }) => {
      for (const value of HOSTILE) {
        const quoted = value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
        await mount(`<${tag} id="host" ${attribute}="${quoted}" ${fixed}>${inner}</${tag}>`);
        expect(await injections(page), JSON.stringify(value)).toEqual({ declarations: 0, markup: 0 });
      }
    });
  }
}

for (const attribute of RESIZE_PLACES) {
  test(`w-resizable panel ${attribute} cannot add a style declaration or markup`, async ({ mount, page }) => {
    for (const value of HOSTILE) {
      await mount('<w-resizable></w-resizable>');
      await page.evaluate(([name, next]) => {
        const panel = document.createElement('w-resizable-panel');
        panel.setAttribute(name, next);
        const box = document.createElement('w-resizable');
        box.append(panel);
        document.querySelector('w-resizable').replaceWith(box);
      }, [attribute, value]);
      expect(await injections(page), JSON.stringify(value)).toEqual({ declarations: 0, markup: 0 });
    }
  });
}

const RECORD_PLACES = [
  ['w-sparkline animation easing', '<w-sparkline value="1,2,3"></w-sparkline>', 'animation', '{"easing":"ease; --injected: yes"}'],
  ['w-snackbar collapsed size', `<w-snackbar ${OPEN} duration="-1"></w-snackbar>`, 'collapsed', '{"width":"1; --injected: yes","height":"1; --injected: yes"}'],
];

for (const [name, html, attribute, value] of RECORD_PLACES) {
  test(`${name} cannot add a style declaration`, async ({ mount, page }) => {
    await mount(html);

    await page.locator(html.slice(1, html.indexOf(' '))).evaluate((host, [key, next]) => host.setAttribute(key, next), [attribute, value]);

    expect(await injections(page)).toEqual({ declarations: 0, markup: 0 });
  });
}
