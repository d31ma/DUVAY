/* <w-form> — form wrapper with aggregate validation.
 *
 * Mirrors Vuetify's <v-form> (https://vuetifyjs.com/en/components/forms/).
 *
 * Attributes:
 *   disabled      - disables every contained control
 *   readonly      - makes every contained control read-only (where supported)
 *   fast-fail     - stop validating at the first failing field
 *   validate-on   - when fields validate: "input" (default) | "blur" | "submit"
 *                   (space-separated combos allowed, e.g. "blur submit")
 *   value         - reflects validity: "true" valid, "false" invalid, absent = not validated
 *
 * Events:
 *   submit        - { valid, errors }; once per press, after listeners on the inner
 *                   <form>. The native submit is prevented. If the inner form has
 *                   an action, valid data is sent unless preventDefault() is called.
 *                   As with a plain form: a listener on the inner <form> that stops
 *                   propagation keeps the event from <w-form>, and a hand-made
 *                   submit event never sends the form
 *   change        - { value: boolean | null } when aggregate validity changes
 *
 * Methods (call via element ref, matching v-form's exposed API):
 *   validate()        -> { valid, errors: [{ id, errorMessages }] }
 *   reset()           -> reset field values and validation
 *   resetValidation() -> clear validation, keep values
 *
 * Getters: items, errors, isValid, isValidating, isDisabled, isReadonly
 *
 * ponytail: validation is native HTML5 constraint validation (required, type,
 * pattern, min/max...). Upgrade path: add a per-field `rules` array + a w-field
 * validate() hook if JS validators beyond the platform's are ever needed.
 */

/** @typedef {HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement} FormControl */
/** @typedef {{ id: string, errorMessages: string[] }} FieldError */
export class WForm extends WElement {
  static attrs = ['fast-fail', 'validate-on'];

  /** @type {WeakMap<EventListenerOrEventListenerObject, EventListener>} */
  _captureListeners = new WeakMap();

  /** @param {Event} submitted */
  _submitHandler = (submitted) => this._onSubmit(submitted);

  get fastFail()  { return this.hasAttribute('fast-fail'); }
  get validateOn() { return this._attr('validate-on', 'input'); }
  get isDisabled() { return this.hasAttribute('disabled'); }
  get isReadonly() { return this.hasAttribute('readonly'); }
  get items()      { return this._fields(); }
  get errors()     { return this._errors || []; }
  get isValidating() { return false; }
  get isValid() {
    const v = this.getAttribute('value');
    return v == null ? null : v === 'true';
  }

  _template() { return `<form class="w-form" novalidate><slot></slot></form>`; }

  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(type, listener, options) {
    super.addEventListener(type, this._hostListener(type, listener, options), options);
  }

  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | EventListenerOptions} [options]
   */
  removeEventListener(type, listener, options) {
    super.removeEventListener(type, this._hostListener(type, listener, options), options);
    this._forgetHostListener(type, listener, options);
  }

  _events() {
    // Re-applied after every render (base calls _events() post-render).
    this._applyState();

    // Delegated listeners attach to the host once and survive re-renders.
    if (this._formBound) return;
    this._formBound = true;

    super.addEventListener('submit', (event) => this._listenLastOnInnerForm(event), true);
    this.addEventListener('input', (event) => this._onFieldEvent(event, 'input'), true);
    this.addEventListener('blur', (event) => this._onFieldEvent(event, 'blur'), true);
  }

  /* ── Public API (mirrors v-form's exposed ref) ─────────────────────────── */

  validate() {
    /** @type {FieldError[]} */
    const errors = [];
    let valid = true;

    this._fields().forEach((el, i) => {
      if (!valid && this.fastFail) return;
      const ok = el.validity.valid;
      this._mark(el, ok);
      if (!ok) {
        valid = false;
        errors.push({ id: this._fieldId(el, i), errorMessages: [el.validationMessage] });
      }
    });

    this._errors = errors;
    this._setValidity(this._fields().length ? valid : null);
    return { valid, errors };
  }

  reset() {
    this.querySelector('form')?.reset();
    this.resetValidation();
  }

  resetValidation() {
    this._fields().forEach((el) => this._mark(el, null));
    /** @type {FieldError[]} */
    this._errors = [];
    this._setValidity(null);
  }

  /* ── Internals ─────────────────────────────────────────────────────────── */

  /** @returns {FormControl[]} */
  _fields() {
    // willValidate is false for disabled controls, buttons, fieldsets, etc.
    return Array.from(/** @type {NodeListOf<FormControl>} */ (this.querySelectorAll('input, select, textarea')))
      .filter((el) => el.willValidate);
  }

  /**
   * @param {FormControl} el
   * @param {number} i
   */
  _fieldId(el, i) {
    return el.name || el.id || ('field-' + i);
  }

  /** @param {Event} event */
  _listenLastOnInnerForm(event) {
    if (event.target === this) return;
    this.querySelector('form')?.removeEventListener('submit', this._submitHandler);
    this.querySelector('form')?.addEventListener('submit', this._submitHandler, { once: true });
  }

  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   * @returns {EventListenerOrEventListenerObject}
   */
  _hostListener(type, listener, options) {
    return this._isSubmitCapture(type, listener, options) ? this._captureListener(listener, options) : listener;
  }

  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   * @returns {boolean}
   */
  _isSubmitCapture(type, listener, options) {
    return type === 'submit' && !!listener && this._isCapture(options);
  }

  /**
   * @param {boolean | AddEventListenerOptions} [options]
   * @returns {boolean}
   */
  _isCapture(options) {
    return typeof options === 'boolean' ? options : !!options?.capture;
  }

  /**
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   * @returns {EventListener}
   */
  _captureListener(listener, options) {
    const wrapper = this._captureListeners.get(listener) || this._skipInnerSubmit(listener, options);
    this._captureListeners.set(listener, wrapper);
    return wrapper;
  }

  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | EventListenerOptions} [options]
   */
  _forgetHostListener(type, listener, options) {
    if (this._isSubmitCapture(type, listener, options)) this._captureListeners.delete(listener);
  }

  /**
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   * @returns {EventListener}
   */
  _skipInnerSubmit(listener, options) {
    /** @type {EventListener} */
    const wrapper = (event) => {
      if (this._isFromInnerForm(event)) return super.addEventListener('submit', wrapper, options);
      return this._deliver(listener, event);
    };
    return wrapper;
  }

  /**
   * @param {EventListenerOrEventListenerObject} listener
   * @param {Event} event
   */
  _deliver(listener, event) {
    if (typeof listener === 'function') listener.call(this, event);
    else listener.handleEvent(event);
  }

  /**
   * @param {Event} event
   * @returns {boolean}
   */
  _isFromInnerForm(event) {
    return event.bubbles && !!this.querySelector('form')?.contains(/** @type {Node} */ (event.target));
  }

  /** @param {Event} event */
  _onSubmit(event) {
    if (event.bubbles && !event.cancelBubble) this._answerSubmit(event);
  }

  /** @param {Event} event */
  _answerSubmit(event) {
    event.stopPropagation();
    const result = this.validate();
    const accepted = this._announce(result);

    // Like v-form: only let the browser actually submit when valid, the
    // consumer didn't preventDefault, and there's somewhere to submit to.
    const form = this.querySelector('form');
    if (accepted && event.isTrusted && !event.defaultPrevented && result.valid && form && form.getAttribute('action')) {
      form.submit();
    }
    event.preventDefault();
  }

  /** @param {{ valid: boolean, errors: FieldError[] }} detail */
  _announce(detail) {
    return this.dispatchEvent(new CustomEvent('submit', { detail, bubbles: true, composed: true, cancelable: true }));
  }

  /**
   * @param {Event} event
   * @param {string} kind
   */
  _onFieldEvent(event, kind) {
    if (!this.validateOn.split(/\s+/).includes(kind)) return;
    const el = /** @type {FormControl} */ (event.target);
    if (!el || !this._fields().includes(el)) return;
    this._mark(el, el.validity.valid);
    this._refreshValidity();
  }

  // Aggregate validity from only the fields that have been validated so far,
  // so untouched fields don't flip the form to valid prematurely.
  _refreshValidity() {
    const states = this._fields().map((el) => el.getAttribute('w-validated'));
    if (states.some((s) => s === 'invalid')) return this._setValidity(false);
    if (states.length && states.every((s) => s === 'valid')) return this._setValidity(true);
    this._setValidity(null);
  }

  // ok === true: valid, false: invalid, null: cleared.
  /**
   * @param {Element} el
   * @param {boolean | null} ok
   */
  _mark(el, ok) {
    if (ok === null) {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('w-validated');
    } else {
      el.setAttribute('w-validated', ok ? 'valid' : 'invalid');
      if (ok) el.removeAttribute('aria-invalid');
      else el.setAttribute('aria-invalid', 'true');
    }
    const field = el.closest('.w-field');
    if (field) field.classList.toggle('w-field-error', ok === false);
  }

  /** @param {boolean | null} value */
  _setValidity(value) {
    if (this._validity === value) return;
    /** @type {boolean | null | undefined} */
    this._validity = value;
    this._silentSet('value', value === null ? null : (value ? 'true' : 'false'));
    this._emit('change', { value });
  }

  // Cascade disabled/readonly onto contained native controls. We tag what the
  // form imposed (w-form-*) so toggling the form back on never clobbers a
  // control that was individually disabled/readonly.
  // ponytail: operates on native controls directly; a w-* child that re-renders
  // mid-session reapplies its own state, which is the desired precedence anyway.
  _applyState() {
    const dis = this.isDisabled;
    const ro = this.isReadonly;
    /** @type {NodeListOf<HTMLElement & { disabled?: boolean, readOnly?: boolean }>} */ (this.querySelectorAll('input, select, textarea, button')).forEach((el) => {
      this._cascade(el, 'disabled', dis);
      if ('readOnly' in el) this._cascade(el, 'readOnly', ro);
    });
  }

  /**
   * @param {HTMLElement & { disabled?: boolean, readOnly?: boolean }} el
   * @param {'disabled' | 'readOnly'} prop
   * @param {boolean} on
   */
  _cascade(el, prop, on) {
    const flag = 'wForm' + prop;
    if (on) {
      if (!el[prop]) { el[prop] = true; el.dataset[flag] = '1'; }
    } else if (el.dataset[flag]) {
      el[prop] = false;
      delete el.dataset[flag];
    }
  }
}

if (!customElements.get('w-form')) customElements.define('w-form', WForm);
