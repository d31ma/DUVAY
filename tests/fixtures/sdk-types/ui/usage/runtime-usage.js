import {
  WElement,
  WFocusTarget,
  WIcons,
  WLiveAnnouncer,
  WOfflineText,
  wBindActivation,
  wBindCloseOnBack,
  wBoolAttr,
  wCalendarDate,
  wCalendarDays,
  wCalendarEndOfWeek,
  wCalendarStartOfWeek,
  wIconHtml,
  wNumberAttr,
  wParseRecords,
  wPrimitiveValue,
  wRecordValue,
  wSafeImageUrl,
  wSafeUrl,
  wTrapFocus,
  wValue,
  wValueList,
  wWatchMobile,
} from '../../vendor/duvay/sdk/runtime.js';
import { WTransition } from '../../vendor/duvay/sdk/transition.js';
import '../../vendor/duvay/sdk/core.js';

export class AcmeUsage extends WElement {
  /** @type {string[]} */
  static attrs = ['items', 'open'];

  /** @returns {boolean} */
  get open() {
    return this._bool('open');
  }

  /** @returns {void} */
  show() {
    this.setAttribute('open', '');
  }

  /** @param {string} reason @returns {void} */
  close(reason) {
    this._emit('close', { reason });
  }

  /** @returns {void} */
  _rerender() {
    this._render();
  }

  /** @returns {string} */
  _template() {
    const label = this._attr('label', 'Save').toUpperCase();
    const marks = this._cls({ 'acme-usage--on': wBoolAttr(this, 'on') });
    return `<ul${this._attrs({ 'data-label': label })} class="acme-usage${marks}">${this.#rows()}</ul>${this.#links()}`;
  }

  /** @returns {void} */
  _events() {
    const button = this._q('button');
    wBindActivation(this, button);
    wBindCloseOnBack(this);
    wWatchMobile(this);
    this._attachRipple(button);
    WFocusTarget.focus(this._q('.acme-usage__first'));
    this.addEventListener('keydown', (event) => wTrapFocus(event, this));
  }

  /** @returns {string} */
  #rows() {
    const rows = wValueList(this._dataAttr('items', '')).map((item) => `<li>${this._esc(item)}</li>`);
    return rows.slice(0, wNumberAttr(this, 'count', rows.length)).join('');
  }

  /** @returns {string} */
  #links() {
    const addresses = `${wSafeUrl(this._attr('href'))}${wSafeImageUrl(this._attr('src'))}`;
    return `${addresses}${wIconHtml(this, 'icon', 'acme-usage__icon')}${WOfflineText.locale(this)}`;
  }
}

/** @param {unknown} value @returns {string[]} */
export function names(value) {
  /** @type {Array<Record<string, string>>} */
  const records = wParseRecords(value);
  return records.map((record) => wRecordValue(record, 'name').trim());
}

/** @param {AcmeUsage} element @param {Record<string, string | null>} record @returns {unknown[]} */
export function edges(element, record) {
  /** @type {string | undefined} */
  const missing = element.getAttribute('fallback') ?? undefined;
  WIcons.set('acme-text', { type: 'text', render: (name, set, { iconClass }) => `${iconClass} ${name}` });
  return [
    wRecordValue(record, 'name').trim(),
    wValue(element, missing).trim(),
    wPrimitiveValue(element, missing).trim(),
    WOfflineText.fill('{name} sent', { name: element.getAttribute('name') }),
    new Intl.DateTimeFormat('en', { ...WOfflineText.cycleOption('h23') }),
    element._q('svg')?.viewBox,
    element._qAll('circle')[0]?.r,
  ];
}

/** @returns {Date[]} */
export function week() {
  const today = wCalendarDate('2026-01-05', new Date());
  return wCalendarDays(wCalendarStartOfWeek(today, 1), wCalendarEndOfWeek(today, 1));
}

/** @param {string} name @returns {string} */
export function icon(name) {
  WIcons.set('acme', { type: 'svg', paths: { close: '<path d="M0 0"/>' } }).alias('close', 'acme:close');
  return WIcons.resolve(name, { iconClass: 'w-icon' });
}

/** @param {WTransition} transition @returns {Promise<unknown>} */
export function animate(transition) {
  return Promise.all(transition.items().map((item) => transition.enter(item)));
}

/** @param {AcmeUsage} element @returns {void} */
export function wrongUses(element) {
  // @ts-expect-error
  element._esc();
  // @ts-expect-error
  element._notAMember();
  // @ts-expect-error
  wCalendarDays('2026-01-01', '2026-01-02');
  // @ts-expect-error
  WLiveAnnouncer.announce('acme-usage');
  // @ts-expect-error
  WIcons.set('acme', { type: 'unknown' });
}
