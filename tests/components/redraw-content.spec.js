import { expect, test } from '../setup/component-test.js';

function set(page, id, name, value) {
  return page.evaluate(([target, attribute, next]) => {
    const element = document.getElementById(target);
    if (next === null) element.removeAttribute(attribute);
    else element.setAttribute(attribute, next);
  }, [id, name, value]);
}

for (const tag of ['w-empty', 'w-empty-state']) {
  test(`${tag} draws only the new content after an attribute changes`, async ({ mount, page }) => {
    await mount(`<${tag} id="e" title="First" text="Old text"></${tag}>`);
    await set(page, 'e', 'title', 'Second');
    await set(page, 'e', 'text', 'New text');

    await expect(page.locator('#e .w-empty')).toHaveCount(1);
    await expect(page.locator('#e .w-empty-title')).toHaveText('Second');
    await expect(page.locator('#e .w-empty-subtitle')).toHaveText('New text');
  });
}

test('w-empty keeps an authored illustration through redraws, also behind an icon', async ({ mount, page }) => {
  await mount('<w-empty id="e" title="T"><span class="art">Art</span></w-empty>');
  await set(page, 'e', 'icon', 'X');
  await expect(page.locator('#e .art')).toHaveCount(0);

  await set(page, 'e', 'icon', null);
  await set(page, 'e', 'title', 'U');

  await expect(page.locator('#e .w-empty-media .art')).toHaveCount(1);
  await expect(page.locator('#e .w-empty')).toHaveCount(1);
});

test('w-skeleton-loader draws new bones when its type changes', async ({ mount, page }) => {
  await mount('<w-skeleton-loader id="s" type="text"></w-skeleton-loader>');
  await set(page, 's', 'type', 'avatar');

  await expect(page.locator('#s .w-skeleton-avatar')).toHaveCount(1);
  await expect(page.locator('#s .w-skeleton-text')).toHaveCount(0);
  await expect(page.locator('#s .w-skeleton-loader')).toHaveCount(1);
});

test('w-skeleton-loader shows the content that was inside it once loading ends', async ({ mount, page }) => {
  await mount('<w-skeleton-loader id="s" loading type="text"><p class="real">Real content</p></w-skeleton-loader>');
  await expect(page.locator('#s .real')).toHaveCount(0);

  await set(page, 's', 'loading', null);
  await expect(page.locator('#s .real')).toHaveText('Real content');
  await expect(page.locator('#s .w-skeleton-loader')).toHaveCount(0);

  await set(page, 's', 'loading', '');
  await expect(page.locator('#s .real')).toHaveCount(0);
  await set(page, 's', 'loading', null);
  await expect(page.locator('#s .real')).toHaveText('Real content');
});

test('w-skeleton shows content that the app adds while it is loading', async ({ mount, page }) => {
  await mount('<w-skeleton id="s" loading></w-skeleton>');
  await page.evaluate(() => document.getElementById('s').insertAdjacentHTML('beforeend', '<p class="later">Arrived</p>'));
  await set(page, 's', 'loading', null);

  await expect(page.locator('#s .later')).toHaveText('Arrived');
  await expect(page.locator('#s .w-skeleton-loader')).toHaveCount(0);
});

for (const tag of ['w-progress', 'w-progress-linear', 'w-progress-circular']) {
  test(`${tag} shows the new value in one progress bar`, async ({ mount, page }) => {
    await mount(`<${tag} id="p" value="10"></${tag}>`);
    await set(page, 'p', 'value', '90');

    await expect(page.locator('#p [role="progressbar"]')).toHaveCount(1);
    await expect(page.locator('#p [role="progressbar"]')).toHaveAttribute('aria-valuenow', '90');
    await expect(page.locator('#p')).toContainText('90%');
    await expect(page.locator('#p')).not.toContainText('10%');
  });
}

for (const tag of ['w-data-table-row', 'w-data-table-headers']) {
  test(`${tag} keeps its content once, in one row, through redraws`, async ({ mount, page }) => {
    await mount(`<${tag} id="r"><span class="cell">Cell</span></${tag}>`);
    await set(page, 'r', 'loading', '');
    await set(page, 'r', 'loading', null);

    await expect(page.locator('#r w-row')).toHaveCount(1);
    await expect(page.locator('#r .cell')).toHaveCount(1);
  });
}

test('no tag moves its own old output into a slot when it redraws', async ({ mount, page, duvayOs }) => {
  test.skip(Boolean(duvayOs), 'the redraw logic does not depend on the skin');
  test.setTimeout(120000);
  await mount('<p></p>');

  const affected = await page.evaluate(async () => {
    const tick = () => new Promise((done) => setTimeout(done, 0));
    const steps = [['value', '90'], ['title', 'B'], ['type', 'avatar'], ['loading', ''], ['loading', null], ['icon', 'X'], ['icon', null], ['image', '/a.png'], ['image', null], ['label', 'L'], ['text', 'T'], ['size', 'large']];
    const found = [];
    for (const tag of window.__wTags) {
      const element = document.createElement(tag);
      element.setAttribute('value', '10');
      element.setAttribute('title', 'A');
      document.querySelector('#root').replaceChildren(element);
      await tick();
      const mark = () => element.querySelectorAll('*').forEach((node) => { node.dataset.drawn = '1'; });
      mark();
      for (const [name, value] of steps) {
        const before = element.firstChild;
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
        await tick();
        const redrawn = element.firstChild !== before;
        if (redrawn && [...element.querySelectorAll('slot')].some((slot) => slot.querySelector('[data-drawn]'))) {
          found.push(`${tag} (${name})`);
          break;
        }
        mark();
      }
    }
    return found;
  });

  expect(affected).toEqual([]);
});
