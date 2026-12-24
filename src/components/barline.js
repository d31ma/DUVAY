/* <w-barline> — the bar chart form of <w-sparkline>. It takes the same
 * attributes and properties, except `type`.
 */
import { WSparkline } from './sparkline.js';

export class WBarline extends WSparkline {
  get type() { return 'bar'; }
}

if (!customElements.get('w-barline')) {
  customElements.define('w-barline', WBarline);
}
