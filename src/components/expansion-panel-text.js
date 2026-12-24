/* <w-expansion-panel-text> — Expansion panel body subcomponent */

class WExpansionPanelText extends WElement {
  _template() {
    // Inside a panel the panel already draws the body.
    if (this.closest('w-expansion-panel')) return '<div class="w-expansion-panel-text__content"><slot></slot></div>';
    return `<div class="w-expand-body w-expansion-panel-text"><slot></slot></div>`;
  }
}

if (!customElements.get('w-expansion-panel-text')) {
  customElements.define('w-expansion-panel-text', WExpansionPanelText);
}
