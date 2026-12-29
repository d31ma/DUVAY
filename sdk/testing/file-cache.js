import { readFile, stat } from 'node:fs/promises';

export class FileCache {
  /** @type {Map<string, { stamp: string, body: Promise<Buffer> }>} */
  #entries = new Map();

  /**
   * @param {string} path
   * @returns {Promise<Buffer>}
   */
  async read(path) {
    return this.#current(path, await FileCache.#stampOf(path));
  }

  /**
   * @param {string} path
   * @param {string} stamp
   * @returns {Promise<Buffer>}
   */
  #current(path, stamp) {
    const entry = this.#entries.get(path);
    return entry?.stamp === stamp ? entry.body : this.#load(path, stamp);
  }

  /**
   * @param {string} path
   * @param {string} stamp
   * @returns {Promise<Buffer>}
   */
  #load(path, stamp) {
    const body = readFile(path).catch((error) => {
      this.#entries.delete(path);
      throw error;
    });
    this.#entries.set(path, { stamp, body });
    return body;
  }

  /**
   * @param {string} path
   * @returns {Promise<string>}
   */
  static async #stampOf(path) {
    const { mtimeMs, size } = await stat(path);
    return `${mtimeMs}:${size}`;
  }
}
