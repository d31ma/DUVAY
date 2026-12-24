/* <w-calendar-weekly> — the week view of <w-calendar>. It takes the same
 * attributes and properties, except `type`.
 */
import { WCalendar } from './calendar.js';

export class WCalendarWeekly extends WCalendar {
  get type() { return 'week'; }
}

if (!customElements.get('w-calendar-weekly')) {
  customElements.define('w-calendar-weekly', WCalendarWeekly);
}
