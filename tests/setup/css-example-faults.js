/* What makes a drawn CSS-class example broken. `findCssExampleFaults` runs inside
 * the page, so it can use nothing from outside its own body. */
export function findCssExampleFaults({ names, prefixes }) {
  const root = document.getElementById('root');
  const elements = [...root.querySelectorAll('*')];
  /* The test page's body is an app grid, which would put the example in the
   * narrow sidebar column. An example is judged at the full width. */
  root.style.gridColumn = '1 / -1';

  /* A class that no stylesheet and no component knows does nothing. */
  const unknown = () => {
    const known = new Set(names);
    return elements.flatMap((element) => [...element.classList])
      .filter((name) => name.startsWith('w-') && !known.has(name)
        && !prefixes.some((prefix) => name.startsWith(prefix)))
      .map((name) => `no such class .${name}`);
  };

  /* A box of one pixel holds text for screen readers only. */
  const drawn = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    && !(element.offsetWidth <= 1 && element.offsetHeight <= 1);

  /* The part of a line that its scrolling or clipping parents let through. */
  const seen = (line, owner) => {
    let { left, right, top, bottom } = line;
    for (let node = owner; node && node !== root; node = node.parentElement) {
      const style = getComputedStyle(node);
      const frame = node.getBoundingClientRect();
      if (style.overflowX !== 'visible') {
        left = Math.max(left, frame.left);
        right = Math.min(right, frame.right);
      }
      if (style.overflowY !== 'visible') {
        top = Math.max(top, frame.top);
        bottom = Math.min(bottom, frame.bottom);
      }
    }
    return { left, right, top, bottom };
  };

  /* One box for each line, so a wrapped sentence does not cover its neighbours. */
  const linesOf = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()]
      .map((line) => ({ node, word: node.textContent.trim(), box: seen(line, node.parentElement) }))
      .filter(({ box }) => box.right - box.left > 1 && box.bottom - box.top > 1);
  };

  const texts = () => {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.textContent.trim() && drawn(node.parentElement)) found.push(...linesOf(node));
    }
    return found;
  };

  const covers = (first, second) => Math.min(first.right, second.right) - Math.max(first.left, second.left) > 2
    && Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 2;

  const collisions = () => {
    const all = texts();
    return all.flatMap((first, index) => all.slice(index + 1)
      .filter((second) => second.node !== first.node && covers(first.box, second.box))
      .map((second) => `text "${first.word}" covers "${second.word}"`));
  };

  /* An hour label belongs to the interval at the same position. */
  const hourRows = () => [...root.querySelectorAll('.w-calendar-schedule-scroll')].flatMap((schedule) => {
    const intervals = schedule.querySelector('.w-calendar-intervals');
    const slots = [...(intervals?.querySelectorAll('.w-calendar-interval') || [])];
    return [...schedule.querySelectorAll('.w-calendar-time-label')]
      .map((label, index) => ({ label, slot: slots[index] }))
      .filter(({ label, slot }) => slot
        && Math.abs(label.getBoundingClientRect().height - slot.getBoundingClientRect().height) > 2)
      .map(({ label }) => `hour label "${label.textContent}" is not as tall as its interval`);
  });

  return [...new Set([...unknown(), ...collisions(), ...hourRows()])];
}
