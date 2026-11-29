# Building a component with the DuVay SDK

This guide is for AI agents and developers. It is all you need. Follow it in
order. Your work is done only when `check` says **PASS**. Below, a command such
as `check` means `bun vendor/duvay/sdk/duvay-sdk.js check`.

## Words

| Word | Meaning |
|---|---|
| Tag | One element name, such as `<acme-notice>`. |
| Custom component | A component your project owns. Its tag starts with your prefix. |
| Copy | A DuVay component you copied into your project. It keeps its `w-` name. |
| Core | The components DuVay itself ships. You may use them; never edit them. |
| Pin | The exact DuVay commit your project uses. |
| Runtime | `sdk/runtime.js`: the only DuVay code your component may import. |

## Before you start

1. The DuVay source is **inside your project**, usually `vendor/duvay`, at the
   pinned commit. It is read-only. Never edit a file in it.
2. `package.json` has `"type": "module"`.
3. The test tools are installed (development only):

```bash
bun add -d @playwright/test axe-core
```

```bash
bunx playwright install chromium
```

Run every command from your project folder, like this:

```bash
bun vendor/duvay/sdk/duvay-sdk.js check
```

`duvay.project.json` holds your prefix, the pinned DuVay and your components.
The first `new` or `copy` creates it; give `--prefix` then (2 to 8 lowercase
letters, never `w`). If `vendor/duvay` is not a git checkout, also give
`--commit <the 40-character commit>`.

## Commands

| Command | What it does |
|---|---|
| `new <name> [--folder ui] [--prefix acme] [--commit <sha>]` | Make a new component from the template. |
| `check [--no-tests]` | Check every component. See "When check fails". |
| `copy <w-name>...` | Copy DuVay components into your project. |
| `note <w-name> "why"` | Record why you changed a copy. |
| `pin [--commit <sha>]` | Record the DuVay source after you moved it. |
| `update [<w-name>...]` | Bring DuVay's newer changes into your copies. |

## Make a new component

1. First look: is there already a DuVay core tag or a plain HTML element that
   does it? If yes, use that instead.
2. Run `new <name>`, for example `new file-chip`. You get five files in
   `ui/<prefix>-<name>/`:

| File | What goes in it |
|---|---|
| `<tag>.js` | One class that extends `WElement`. |
| `<tag>.css` | Its styles, using DuVay tokens only. |
| `<tag>.spec.md` | What it does. |
| `<tag>.test.js` | Its tests. |
| `<tag>.demo.html` | A page that shows it. |

3. Write the tests first for what it must show, what it must send, keyboard use
   and accessibility. Then write the component.
4. Keep the spec file true. Its `Attributes:` line must list exactly the
   `static attrs` of the class, separated by `;`.
5. Run `check` until it says **PASS**.
6. Load it in your app after DuVay: `vendor/duvay/src/duvay.css`, then
   `vendor/duvay/src/duvay-wc.js` (every DuVay component), then
   `ui/<tag>/<tag>.js`. If your app uses copies, load `vendor/duvay/sdk/core.js`
   (core only) instead of `duvay-wc.js`.

## The component

```js
/* <acme-file-chip> — a file name with a remove button.
 *
 * Attributes:
 *   name - the file name
 *
 * Events:
 *   remove - the button was pressed. detail: { name }
 */
import { WElement } from '../../vendor/duvay/sdk/runtime.js';

class AcmeFileChip extends WElement {
  /** @type {string[]} */
  static attrs = ['name'];

  /** @returns {string} */
  _template() {
    const name = this._esc(this._attr('name', ''));
    return `<span class="acme-file-chip__name">${name}</span>
      <button type="button" class="w-btn w-btn-tonal" aria-label="Remove ${name}">Remove</button>`;
  }

  /** @returns {void} */
  _events() {
    this._q('button').addEventListener('click', () => this._emit('remove', { name: this._attr('name', '') }));
  }
}

customElements.define('acme-file-chip', AcmeFileChip);
```

What `WElement` gives you:

- It calls `_template()` to draw (Light DOM, your page's styles reach it), then
  `_events()` to listen. It draws again when an attribute in `static attrs`
  changes. Keep listeners on elements you draw.
- `_attr(name, fallback)`, `_bool(name)` read attributes.
- `_esc(text)` makes text safe for HTML. Put attribute values in **double**
  quotes (`_esc` does not escape `'`).
- `_q(selector)`, `_qAll(selector)` search inside your element.
- `_emit(name, detail)` sends an event that bubbles.
- `_silentSet(name, value)` mirrors state into an attribute without drawing
  again.
- `<slot></slot>` or `<slot name="x"></slot>` in the template receives the
  element's children.
- For listeners on `window` or `document`, add them in `connectedCallback` and
  remove them in `disconnectedCallback`, calling `super` first.

The runtime also exports safe helpers (`this` is your component):

| Helper | Returns or does |
|---|---|
| `wSafeUrl(value)`, `wSafeImageUrl(value)` | A safe link or image address, or `''`. |
| `wBoolAttr(this, name, fallback)` | `true` unless the attribute is `"false"` or `"0"`. |
| `wNumberAttr(this, name, fallback)` | The attribute as a number. |
| `wClamp(value, min, max)` | The value kept between `min` and `max`. |
| `wValueList(value)` | A comma list or JSON array as a list. |
| `wSetValue(this, value)` | Writes a property to the `value` attribute. |
| `WIcons.resolve(name, { iconClass })` | HTML for an icon. |
| `WFocusTarget.focus(element)` | Focuses the element or the control inside it. |

`runtime.js` lists every export.

### DuVay core parts you can use

- Buttons: class `w-btn` with `w-btn-filled`, `w-btn-tonal`, `w-btn-outlined`
  or `w-btn-text` (one dash). Add `w-btn-primary` to `w-btn-filled`.
- Core tags are listed (without `w-`) in `core-tags.json`. Each one's
  attributes are in the comment at the top of
  `vendor/duvay/src/components/<name>.js` (read it; never edit it).

### Focus after a redraw

DuVay keeps focus when the focused element keeps its place in the new drawing.
If you add or remove elements before it, focus can move to the page: keep the
same elements and change their text, or give focus back in `_events()`.

## Rules

Rules marked **check** make `check` fail.

- Light DOM only, no Shadow DOM. **check**
- Extend `WElement`. Draw in `_template()`, listen in `_events()`.
- Import only the runtime from DuVay. **check**
- No `eval`, `new Function` or `document.write`. **check**
- No network calls (`fetch`, `XMLHttpRequest`, `WebSocket`...). Data comes in as
  attributes or properties. **check**
- Never change `WElement`, DuVay classes or DuVay files. **check**
- Register only your own tag. Never a new `w-` tag. **check**
- Escape every value written into HTML. Links and images only through the safe
  URL helpers.
- Use real HTML first (`<button>`, `<input>`, `<a>`). Add ARIA only where HTML
  has no role.
- Everything works by keyboard, focus is visible, and touch targets are at
  least 44 by 44 pixels (DuVay's `w-btn` does this on touch screens).
- Event names are HTML names (`change`, `input`, `close`) or `verb:noun`.
- No comments in code except the header block at the top and type notes.

## Styles

- Colours, space, corners, shadows and text sizes come only from DuVay's
  `--w-*` tokens. No raw colours. **check**
  - Colours: `--w-surface`, `--w-surface-container`, `--w-text`,
    `--w-text-subtle`, `--w-border`, `--w-outline`, `--w-primary`,
    `--w-on-primary`, `--w-primary-container`, `--w-success`, `--w-warning`,
    `--w-error`, `--w-error-container`, `--w-on-error-container`, `--w-info`.
  - Space `--w-space-1` to `--w-space-8`; corners `--w-radius-md`,
    `--w-radius-lg`. All tokens are in `vendor/duvay/src/tokens.css` and
    `themes.css`. `check` does not notice a misspelled token name.
- `px` only for 1px lines. Use `rem` otherwise. **check**
- Every selector starts with your tag or `.` your tag (`.acme-file-chip`,
  `.acme-file-chip__name`). Animation names too. Never a `.w-` selector.
  **check**
- Layout helpers may be DuVay classes in your HTML, such as `pa-4` or `ga-3`.
- Respect `prefers-reduced-motion` if you animate.

## Tests

Import from the SDK testing file (the template does it for you):

```js
import { test, expect } from '../../vendor/duvay/sdk/testing.js';
```

- `mount(html)` puts HTML on a page with DuVay core and your components.
- `page` is the Playwright page.
- `accessibilityErrors()` runs axe (an automatic accessibility checker) in
  light **and** dark. Expect `[]`.
- `setTheme('light' | 'dark')` switches the theme.
- Import `recordEvents` and `readEvents` by name from the testing file:
  `recordEvents(page, selector, ['change'])`, then
  `readEvents(page, selector)` returns `[{ type, detail }]`.
- Test output appears while the tests run; `check` runs every component's
  tests.

Test: what it shows; hostile text such as `<img src=x onerror=1>` stays text;
the events it sends and their detail; Tab, Enter and Space; accessibility.

## The spec file

```
# acme-file-chip
Purpose: show a file name with a remove button.
HTML inside: <span>, <button>
Attributes: name (string, empty)
Events: remove, detail { name }
Slots: none
States: default, hover and focus-visible on the button
Keyboard: Tab reaches the button; Enter or Space presses it
Accessibility: the button is named "Remove <file name>"
Tokens: --w-space-2, --w-text
```

## The demo page

Modules do not load from `file://`, so serve your project folder, for example:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8000/ui/<tag>/<tag>.demo.html`. The server runs until
you stop it (Ctrl+C); stop it when you are done.

## Copy a DuVay component

Copy a component only when you need it, and keep its `w-` name:

```bash
bun vendor/duvay/sdk/duvay-sdk.js copy w-empty-state
```

- `copy` also copies the parts it needs, its DuVay tests, and writes a spec and
  a demo. It refuses core tags.
- Import the printed modules in your bundle, and **remove DuVay's originals**
  from it. A page can hold only one definition of a tag, so a page that loads
  all of `duvay-wc.js` cannot use the copy.
- Its styles come from `duvay.css`. To restyle it, give it your own class.
- If you change a copy's `.js` or `.css`, run `note <w-name> "why"`.
- `w-data-iterator` and `w-selection-control-group` cannot be copied yet.

## Update DuVay and your copies

1. Move `vendor/duvay` to the new commit.
2. `pin` (add `--commit <sha>` if it is not a git checkout).
3. Every copy you changed must already have a note.
4. `update` (or `update w-alert`). It does a three-way merge
   (`git merge-file`: old DuVay file, your file, new DuVay file) for the code and
   the tests. The old DuVay files are in `.duvay/base/`; keep that folder in git.
5. For a conflict, fix the marked lines, then run `note`.
6. Run `check`. If DuVay added or removed attributes, update the spec file.

## When check fails

| Letter | Meaning | Usual fix |
|---|---|---|
| a | Project file wrong, or one of the five files is missing. | Restore the file; fix `duvay.project.json`. |
| b | A tag name breaks the rules, is used twice, or a component registers another name. | Use `<prefix>-<name>`; register only it. |
| c | A banned call, or an import of DuVay outside the runtime. | Remove it; import from `runtime.js`. |
| d | A raw colour, `px` other than 1px, a `.w-` selector, or a selector that does not start with your tag. | Use tokens and your own selectors. |
| e | The spec's `Attributes:` differ from `static attrs`. | Make them the same. |
| f | A copy changed with no note, or its source commit is unknown. | `note <w-name> "why"`. |
| g | The DuVay source differs from the pin. | Restore it, or `pin` after a real update. |
| h | A test failed, or `package.json` lacks `"type": "module"`. | Read the test output above. |

## Never

Edit files in `vendor/duvay`; define `w-` tags; use `eval` or the network; use
Shadow DOM; turn off or delete a failing check to get a PASS.
