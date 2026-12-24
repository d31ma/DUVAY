/* <w-trendline> — the line chart form of <w-sparkline>. It takes the same
 * attributes and properties, except `type`.
 */
import { WSparkline } from './sparkline.js';

export class WTrendline extends WSparkline {
  get type() { return 'trend'; }
}

if (!customElements.get('w-trendline')) {
  customElements.define('w-trendline', WTrendline);
}
