/* <w-resizable-panel> - resizable pane */

import { wCssValue } from './utils.js';

export class WResizablePanel extends WElement {
  static attrs = ['size', 'min'];

  get size() { return this._attr('size', '1fr'); }
  get min() { return this._attr('min', '10rem'); }

  _template() {
    return `<div class="w-resizable-panel" style="--w-resizable-size: ${this._esc(wCssValue(this.size))}; --w-resizable-min: ${this._esc(wCssValue(this.min))};"><slot></slot></div>`;
  }
}

if (!customElements.get('w-resizable-panel')) {
  customElements.define('w-resizable-panel', WResizablePanel);
}
