/* <w-calendar-monthly> — the month view of <w-calendar>. It takes the same
 * attributes and properties, except `type`.
 */
import { WCalendar } from './calendar.js';

export class WCalendarMonthly extends WCalendar {
  get type() { return 'month'; }
}

if (!customElements.get('w-calendar-monthly')) {
  customElements.define('w-calendar-monthly', WCalendarMonthly);
}
