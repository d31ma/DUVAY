/* Runs inside a page: lists what does not fit the width of the viewport. */
export class PageFit {
  static faults() {
    const viewport = document.documentElement.clientWidth;
    const found = [];
    const scroll = document.scrollingElement.scrollWidth;
    if (scroll > viewport) found.push(`page scrolls sideways: ${scroll} > ${viewport}`);
    const name = (element) => `${element.localName}${[...element.classList].slice(0, 2).map((part) => `.${part}`).join('')}`;
    const clips = (element) => getComputedStyle(element).overflowX !== 'visible';
    const clipped = (element) => {
      for (let node = element; node && node !== document.body; node = node.parentElement) {
        if (clips(node)) return true;
      }
      return false;
    };
    const hasText = (element) => [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
    for (const element of document.body.querySelectorAll('*')) {
      if (!hasText(element) || element.closest('svg') || clipped(element)) continue;
      if (!element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(element);
      const text = range.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      if (box.width <= 1 || text.width <= 1 || text.right <= 0 || box.left >= viewport) continue;
      const wide = element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1;
      if (wide || text.right > viewport + 1) {
        found.push(`text overflows ${name(element)}: "${element.textContent.trim().slice(0, 40)}"`);
      }
    }
    for (const header of document.querySelectorAll('th')) {
      const head = header.closest('thead');
      if (!header.checkVisibility() || (head && head.getBoundingClientRect().width <= 1)) continue;
      const text = header.textContent.trim();
      const range = document.createRange();
      range.selectNodeContents(header);
      const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
      if (!/\s/.test(text) && lines.size > 1) found.push(`word broken in a table header: "${text}"`);
    }
    return [...new Set(found)];
  }
}
