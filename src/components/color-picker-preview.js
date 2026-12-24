/* <w-color-picker-preview> — a swatch of one colour, with its content beside it
 *
 * Attributes:
 *   value - the CSS colour to show
 */
import { wCssValue } from './utils.js';

export class WColorPickerPreview extends WElement {
  static attrs = ['value'];

  _template() {
    const value = wCssValue(this._attr('value', ''));
    const colour = value ? ` style="background:${this._esc(value)}"` : '';
    return `<div class="w-color-picker-preview w-color-picker-preview-row"><span class="w-color-preview"${colour} aria-hidden="true"></span><slot></slot></div>`;
  }
}

if (!customElements.get('w-color-picker-preview')) {
  customElements.define('w-color-picker-preview', WColorPickerPreview);
}
