/* Lists the examples of a docs page that show nothing, or only their own name. */
export class DemoContent {
  static previews = '.demo-preview';
  /* Share of an example's pixels that must differ from its background. */
  static minimumShare = 0.005;
  static tolerance = 24;

  static async faults(page, name) {
    const previews = await page.locator(DemoContent.previews).all();
    const found = await Promise.all(previews.map((preview) => DemoContent.fault(page, preview, name)));
    return found.filter(Boolean);
  }

  static async fault(page, preview, name) {
    if (DemoContent.plain(await preview.innerText()) === DemoContent.plain(name)) {
      return `example shows only its name: "${name}"`;
    }
    const share = await DemoContent.share(page, await preview.screenshot());
    return share < DemoContent.minimumShare ? 'example shows nothing' : '';
  }

  static plain(text) {
    return text.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  static share(page, picture) {
    return page.evaluate(DemoContent.differing, [picture.toString('base64'), DemoContent.tolerance]);
  }

  static async differing([base64, tolerance]) {
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d');
    context.drawImage(image, 0, 0);
    const inset = 6;
    const width = Math.max(1, image.width - 2 * inset);
    const height = Math.max(1, image.height - 2 * inset);
    const { data } = context.getImageData(inset, inset, width, height);
    let differing = 0;
    for (let at = 0; at < data.length; at += 4) {
      const distance = Math.abs(data[at] - data[0]) + Math.abs(data[at + 1] - data[1]) + Math.abs(data[at + 2] - data[2]);
      differing += distance > tolerance ? 1 : 0;
    }
    return differing / (width * height);
  }
}
