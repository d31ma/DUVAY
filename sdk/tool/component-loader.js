import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PageStandIn } from './page-stand-in.js';

export class ComponentLoader {
  /** @type {string} */
  static script = fileURLToPath(new URL('./load-components.js', import.meta.url));
  /** @type {number} */
  static second = 1000;
  /** @type {number} */
  static timeout = 600 * ComponentLoader.second;
  /** @type {string} */
  static timedOut = 'ETIMEDOUT';

  /**
   * @param {string[]} files
   * @returns {{ tags: Record<string, string[]>, errors: Record<string, string> }}
   */
  static load(files) {
    const result = spawnSync(process.execPath, [ComponentLoader.script, ...files], { encoding: 'utf8', timeout: ComponentLoader.timeout });
    return ComponentLoader.#read(result, files);
  }

  /**
   * @param {{ stdout: string, stderr: string, error?: Error & { code?: string } }} result
   * @param {string[]} files
   * @returns {{ tags: Record<string, string[]>, errors: Record<string, string> }}
   */
  static #read(result, files) {
    const line = String(result.stdout).split('\n').find((text) => text.startsWith(PageStandIn.marker));
    return line ? JSON.parse(line.slice(PageStandIn.marker.length)) : ComponentLoader.#failure(result, files);
  }

  /**
   * @param {{ stderr: string, error?: Error & { code?: string } }} result
   * @param {string[]} files
   * @returns {{ tags: Record<string, string[]>, errors: Record<string, string> }}
   */
  static #failure(result, files) {
    const reason = ComponentLoader.#reason(result);
    return { tags: {}, errors: Object.fromEntries(files.map((file) => [file, reason])) };
  }

  /**
   * @param {{ stderr: string, error?: Error & { code?: string } }} result
   * @returns {string}
   */
  static #reason(result) {
    return result.error?.code === ComponentLoader.timedOut ? ComponentLoader.#tooSlow() : ComponentLoader.#stopped(result);
  }

  /** @returns {string} */
  static #tooSlow() {
    return `Loading the components took more than ${ComponentLoader.timeout / ComponentLoader.second} seconds.`;
  }

  /**
   * @param {{ stderr: string }} result
   * @returns {string}
   */
  static #stopped(result) {
    return String(result.stderr).trim() || 'The component loader stopped.';
  }
}
