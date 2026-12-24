/* <w-slider-track> — the bar of a slider, drawn on its own. It has no input;
 * use <w-slider> to choose a value.
 *
 * Attributes:
 *   value - filled share of the bar, 0 to 100
 */
import { wClamp, wNumberAttr } from './utils.js';

export class WSliderTrack extends WElement {
  static attrs = ['value'];

  _template() {
    const filled = wClamp(wNumberAttr(this, 'value', 0), 0, 100);
    return `<span class="w-slider-track"><span class="w-slider-track__fill" style="width:${filled}%"></span><slot></slot></span>`;
  }
}

if (!customElements.get('w-slider-track')) {
  customElements.define('w-slider-track', WSliderTrack);
}
