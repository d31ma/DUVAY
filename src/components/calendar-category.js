/* <w-calendar-category> — the category view of <w-calendar>. It takes the same
 * attributes and properties, except `type`.
 */
import { WCalendar } from './calendar.js';

export class WCalendarCategory extends WCalendar {
  get type() { return 'category'; }
}

if (!customElements.get('w-calendar-category')) {
  customElements.define('w-calendar-category', WCalendarCategory);
}
