/* Waits until a page has stopped moving: fonts are loaded, the page has not
 * changed for some frames, and every animation or transition that ends has
 * ended. Endless ones, such as spinners, stay. */
export class PageSettled {
  static limits = { quiet: 10, most: 300 };

  static async wait(page) {
    await page.evaluate(PageSettled.still, PageSettled.limits);
  }

  /* Resolves in the page. A page that never stops changing is let through after
   * `most` frames, so one such page cannot hang a run. */
  static async still({ quiet, most }) {
    await document.fonts.ready;
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const moving = () => document.getAnimations()
      .filter((animation) => animation.playState === 'running')
      .some((animation) => animation.effect?.getComputedTiming().endTime !== Infinity);
    let changed = false;
    const observer = new MutationObserver(() => { changed = true; });
    observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    for (let frames = 0, calm = 0; calm < quiet && (frames < most || moving()); frames += 1) {
      changed = false;
      await frame();
      calm = changed || moving() ? 0 : calm + 1;
    }
    observer.disconnect();
  }
}
