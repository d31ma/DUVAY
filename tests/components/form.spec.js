import { expect, recordEvents, readEvents, test } from '../setup/component-test.js';

test('w-form cascades disabled and readonly to contained controls', async ({ mount, page }) => {
  await mount(`
    <w-form id="form" disabled readonly>
      <input id="native" type="text">
      <w-input id="wrapped" label="Email" type="email"></w-input>
    </w-form>
  `);

  await expect(page.locator('#native')).toBeDisabled();
  await expect(page.locator('#wrapped input')).toBeDisabled();

  await page.locator('#form').evaluate((el) => el.removeAttribute('disabled'));
  await expect(page.locator('#native')).toBeEnabled();
  await expect(page.locator('#native')).toHaveJSProperty('readOnly', true);
});

test('w-form validate() reports native constraint errors and validity', async ({ mount, page }) => {
  await mount(`
    <w-form id="form">
      <input name="email" type="email" required>
    </w-form>
  `);

  let result = await page.locator('#form').evaluate((el) => el.validate());
  expect(result.valid).toBe(false);
  expect(result.errors).toHaveLength(1);
  expect(result.errors[0].id).toBe('email');
  expect(result.errors[0].errorMessages[0]).toBeTruthy();
  await expect(page.locator('#form input')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#form')).toHaveAttribute('value', 'false');

  await page.locator('#form input').fill('person@example.com');
  result = await page.locator('#form').evaluate((el) => el.validate());
  expect(result.valid).toBe(true);
  expect(result.errors).toHaveLength(0);
  await expect(page.locator('#form input')).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#form')).toHaveAttribute('value', 'true');
});

test('w-form fast-fail stops at the first failing field', async ({ mount, page }) => {
  await mount(`
    <w-form id="form" fast-fail>
      <input name="a" required>
      <input name="b" required>
    </w-form>
  `);

  const result = await page.locator('#form').evaluate((el) => el.validate());
  expect(result.valid).toBe(false);
  expect(result.errors).toHaveLength(1);
  expect(result.errors[0].id).toBe('a');
});

test('w-form submit emits submit with the validation result and is prevented', async ({ mount, page }) => {
  await mount(`
    <w-form id="form">
      <input name="name" required>
      <button type="submit">Go</button>
    </w-form>
  `);
  await recordEvents(page, '#form', ['submit', 'change']);

  await page.locator('#form button').click();
  let events = await readEvents(page, '#form');
  expect(events.find((e) => e.type === 'submit').detail.valid).toBe(false);
  expect(events.some((e) => e.type === 'change' && e.detail.value === false)).toBe(true);

  await page.locator('#form input').fill('Ada');
  await page.locator('#form button').click();
  events = await readEvents(page, '#form');
  const submits = events.filter((e) => e.type === 'submit');
  expect(submits[submits.length - 1].detail.valid).toBe(true);
});

test('w-form validates w-input and w-textarea through forwarded constraint attributes', async ({ mount, page }) => {
  await mount(`
    <w-form id="form">
      <w-input name="email" type="email" required></w-input>
      <w-textarea name="bio" required minlength="5"></w-textarea>
    </w-form>
  `);

  // Constraint attributes reach the native controls.
  await expect(page.locator('#form w-input input')).toHaveAttribute('required', '');
  await expect(page.locator('#form w-textarea textarea')).toHaveAttribute('minlength', '5');

  let result = await page.locator('#form').evaluate((el) => el.validate());
  expect(result.valid).toBe(false);
  expect(result.errors.map((e) => e.id).sort()).toEqual(['bio', 'email']);

  await page.locator('#form w-input input').fill('person@example.com');
  await page.locator('#form w-textarea textarea').fill('A long enough bio');
  result = await page.locator('#form').evaluate((el) => el.validate());
  expect(result.valid).toBe(true);
});

test('w-form validate-on="input" validates fields as they change, reset clears it', async ({ mount, page }) => {
  await mount(`
    <w-form id="form" validate-on="input">
      <input name="email" type="email" required value="bad">
    </w-form>
  `);

  await page.locator('#form input').fill('still-bad');
  await page.locator('#form input').dispatchEvent('input');
  await expect(page.locator('#form input')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#form')).toHaveAttribute('value', 'false');

  await page.locator('#form input').fill('good@example.com');
  await page.locator('#form input').dispatchEvent('input');
  await expect(page.locator('#form input')).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#form')).toHaveAttribute('value', 'true');

  await page.locator('#form').evaluate((el) => el.resetValidation());
  await expect(page.locator('#form input')).not.toHaveAttribute('aria-invalid');
  await expect(page.locator('#form')).not.toHaveAttribute('value');
});

test('w-form calls each submit listener once per press', async ({ mount, page }) => {
  await mount('');

  const calls = await page.locator('#root').evaluate(async (root) => {
    const press = async (attach) => {
      const heard = [];
      const note = (place) => (event) => heard.push(`${place} got ${event.constructor.name}`);
      const host = document.createElement('w-form');
      host.innerHTML = '<input name="name" value="a"><button type="submit">Go</button>';
      attach.early?.(host, note);
      root.replaceChildren(host);
      await Promise.resolve();
      attach.late?.(host, note);
      host.querySelector('button').click();
      return heard;
    };
    const onHost = (host, note) => host.addEventListener('submit', note('host'));
    const onInner = (host, note) => host.querySelector('form').addEventListener('submit', note('inner'));
    return {
      hostBeforeRender: await press({ early: onHost }),
      hostAfterRender: await press({ late: onHost }),
      innerForm: await press({ late: onInner }),
      both: await press({ early: onHost, late: onInner }),
      afterRedraw: await press({ early: onHost, late: (host) => host.setAttribute('validate-on', 'submit') }),
    };
  });

  expect(calls).toEqual({
    hostBeforeRender: ['host got CustomEvent'],
    hostAfterRender: ['host got CustomEvent'],
    innerForm: ['inner got SubmitEvent'],
    both: ['inner got SubmitEvent', 'host got CustomEvent'],
    afterRedraw: ['host got CustomEvent'],
  });
});

test('w-form submits to the action of its inner form unless a listener cancels', async ({ mount, page }) => {
  await mount('');

  const submitted = await page.locator('#root').evaluate(async (root) => {
    const press = async (cancelOn) => {
      const host = document.createElement('w-form');
      host.innerHTML = '<input name="name" value="a"><button type="submit">Go</button>';
      root.replaceChildren(host);
      await Promise.resolve();
      const form = host.querySelector('form');
      let sent = false;
      form.submit = () => { sent = true; };
      form.setAttribute('action', '/sent');
      cancelOn?.(host, form).addEventListener('submit', (event) => event.preventDefault());
      host.querySelector('button').click();
      return sent;
    };
    return {
      noListener: await press(null),
      hostCancels: await press((host) => host),
      innerFormCancels: await press((host, form) => form),
    };
  });

  expect(submitted).toEqual({ noListener: true, hostCancels: false, innerFormCancels: false });
});

test('w-form calls each capture-phase submit listener once per press', async ({ mount, page }) => {
  await mount('');

  const calls = await page.locator('#root').evaluate(async (root) => {
    const press = async ({ early, late, presses = 1 }) => {
      const heard = [];
      const note = (place) => (event) => heard.push(`${place} got ${event.constructor.name}`);
      const host = document.createElement('w-form');
      host.innerHTML = '<input name="name" value="a"><button type="submit">Go</button>';
      early?.(host, note);
      root.replaceChildren(host);
      await Promise.resolve();
      late?.(host, note);
      for (let count = 0; count < presses; count += 1) host.querySelector('button').click();
      return heard;
    };
    const capture = (host, note) => host.addEventListener('submit', note('host'), true);
    return {
      beforeRender: await press({ early: capture }),
      afterRender: await press({ late: capture }),
      withInnerForm: await press({
        early: capture,
        late: (host, note) => host.querySelector('form').addEventListener('submit', note('inner')),
      }),
      listenerObject: await press({
        late: (host, note) => host.addEventListener('submit', { handleEvent: note('object') }, { capture: true }),
      }),
      onceOverTwoPresses: await press({
        early: (host, note) => host.addEventListener('submit', note('once'), { capture: true, once: true }),
        presses: 2,
      }),
      removed: await press({
        late: (host, note) => {
          const listener = note('removed');
          host.addEventListener('submit', listener, true);
          host.removeEventListener('submit', listener, true);
        },
      }),
    };
  });

  expect(calls).toEqual({
    beforeRender: ['host got CustomEvent'],
    afterRender: ['host got CustomEvent'],
    withInnerForm: ['inner got SubmitEvent', 'host got CustomEvent'],
    listenerObject: ['object got CustomEvent'],
    onceOverTwoPresses: ['once got CustomEvent'],
    removed: [],
  });
});

test('w-form treats a hand-made submit event as a plain form does', async ({ mount, page }) => {
  await mount('');

  const calls = await page.locator('#root').evaluate(async (root) => {
    const press = async (send) => {
      const heard = [];
      const note = (place) => (event) => heard.push(`${place} got ${event.constructor.name}`);
      const host = document.createElement('w-form');
      host.innerHTML = '<input name="name" value="a"><button type="submit">Go</button>';
      root.replaceChildren(host);
      await Promise.resolve();
      const form = host.querySelector('form');
      form.submit = () => heard.push('form sent');
      form.setAttribute('action', '/sent');
      host.addEventListener('submit', note('capture'), true);
      host.addEventListener('submit', note('bubble'));
      send(form);
      return heard;
    };
    return {
      handMade: await press((form) => form.dispatchEvent(new Event('submit', { cancelable: true }))),
      handMadeBubbling: await press((form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))),
      requested: await press((form) => form.requestSubmit()),
    };
  });

  expect(calls).toEqual({
    handMade: ['capture got Event'],
    handMadeBubbling: ['capture got CustomEvent', 'bubble got CustomEvent'],
    requested: ['capture got CustomEvent', 'bubble got CustomEvent', 'form sent'],
  });
});

test('w-form leaves a press alone when a listener on its inner form stops it', async ({ mount, page }) => {
  await mount('');

  const results = await page.locator('#root').evaluate(async (root) => {
    const press = async (stop) => {
      const heard = [];
      const note = (name) => () => heard.push(name);
      const host = document.createElement('w-form');
      host.innerHTML = '<input name="name" value="a"><button type="submit">Go</button>';
      root.replaceChildren(host);
      await Promise.resolve();
      const form = host.querySelector('form');
      // With method="dialog" and no dialog, a send by the browser goes nowhere.
      form.method = 'dialog';
      host.addEventListener('submit', note('w-form'));
      host.addEventListener('submit', note('w-form capture'), true);
      let stopped;
      const stopper = (event) => {
        stopped = event;
        heard.push('stopper');
        event[stop]();
      };
      form.addEventListener('submit', stopper);
      form.addEventListener('submit', note('next'));
      host.querySelector('button').click();
      const first = { heard: heard.splice(0), prevented: stopped.defaultPrevented };
      form.removeEventListener('submit', stopper);
      form.addEventListener('submit', note('late'));
      host.querySelector('button').click();
      return { first, second: heard };
    };
    return {
      stop: await press('stopPropagation'),
      stopNow: await press('stopImmediatePropagation'),
    };
  });

  const second = ['next', 'late', 'w-form capture', 'w-form'];
  expect(results).toEqual({
    stop: { first: { heard: ['stopper', 'next'], prevented: false }, second },
    stopNow: { first: { heard: ['stopper'], prevented: false }, second },
  });
});
