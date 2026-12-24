/* Waits until a page has stopped moving: fonts are loaded and every animation
 * or transition that ends has ended. Endless ones, such as spinners, stay. */
export class PageSettled {
  static async wait(page) {
    await page.evaluate(PageSettled.still);
  }

  /* Resolves in the page. It looks after two frames, so a transition that was
   * just asked for has begun. */
  static async still() {
    await document.fonts.ready;
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const moving = () => document.getAnimations()
      .filter((animation) => animation.playState === 'running')
      .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity);
    for (let turn = 0; turn < 2 || moving().length; turn += 1) await frame();
  }
}
