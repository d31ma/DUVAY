import { readFileSync } from 'node:fs';

export class SourceFiles {
  /** @type {Map<string, Buffer>} */
  contents = new Map();

  /**
   * @param {string} path
   * @returns {Buffer}
   */
  read(path) {
    return this.#keptOrLoaded(path);
  }

  /**
   * @param {string} path
   * @returns {Buffer}
   */
  #keptOrLoaded(path) {
    return this.contents.get(path) || this.#load(path);
  }

  /**
   * @param {string} path
   * @returns {Buffer}
   */
  #load(path) {
    const content = readFileSync(path);
    this.contents.set(path, content);
    return content;
  }
}
