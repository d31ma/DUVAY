/* <w-slider-thumb> — the round handle of a slider, drawn on its own. It has no
 * input; use <w-slider> to choose a value.
 */

export class WSliderThumb extends WElement {
  _template() {
    return `<span class="w-slider-thumb"><slot></slot></span>`;
  }
}

if (!customElements.get('w-slider-thumb')) {
  customElements.define('w-slider-thumb', WSliderThumb);
}
