import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export class PlaywrightSettings {
  /** @type {number} */
  static testTimeout = 30000;
  /** @type {number} */
  static loadTimeout = 600000;
  /** @type {{ width: number, height: number }} */
  static viewport = { width: 1280, height: 720 };

  /**
   * @param {import('../tool/project-file.js').ProjectFile} project
   * @returns {Record<string, unknown>}
   */
  static forProject(project) {
    return {
      testDir: project.folder,
      testMatch: project.entries().map((entry) => PlaywrightSettings.#testGlob(project, entry)),
      outputDir: join(project.folder, 'test-results'),
      globalSetup: fileURLToPath(new URL('./global-setup.js', import.meta.url)),
      reporter: 'line',
      timeout: PlaywrightSettings.testTimeout,
      use: { browserName: 'chromium', viewport: PlaywrightSettings.viewport },
    };
  }

  /**
   * @param {import('../tool/project-file.js').ProjectFile} project
   * @param {{ tag: string, folder: string }} entry
   * @returns {string}
   */
  static #testGlob(project, entry) {
    const file = relative(project.folder, project.fileOf(entry, 'test.js'));
    return `**/${file.split(sep).join('/')}`;
  }
}
