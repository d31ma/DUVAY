/* <w-calendar-daily> — the day view of <w-calendar>. It takes the same
 * attributes and properties, except `type`.
 */
import { WCalendar } from './calendar.js';

export class WCalendarDaily extends WCalendar {
  get type() { return 'day'; }
}

if (!customElements.get('w-calendar-daily')) {
  customElements.define('w-calendar-daily', WCalendarDaily);
}
