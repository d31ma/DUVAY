/* <w-data-table-group-header-row> — the row that names a group of data rows */
import { WTableContext } from './table-context.js';

export class WDataTableGroupHeaderRow extends WElement {
  _template() {
    return `<div class="w-data-table-group-header-row" role="row">`
      + `<div class="w-data-table-group-header-row__cell" role="cell"><slot></slot></div></div>`;
  }

  _events() {
    WTableContext.ensure(this);
  }
}

if (!customElements.get('w-data-table-group-header-row')) {
  customElements.define('w-data-table-group-header-row', WDataTableGroupHeaderRow);
}
