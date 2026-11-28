import { readFileSync } from 'node:fs';
import { SourceText } from './source-text.js';

export class RuntimeExports {
  /** @type {RegExp} */
  static block = /export\s*\{([^}]*)\}/g;

  /**
   * @param {string} path
   * @returns {Set<string>}
   */
  static names(path) {
    const code = new SourceText(readFileSync(path, 'utf8')).withoutComments();
    return new Set([...code.matchAll(RuntimeExports.block)].flatMap((match) => RuntimeExports.#listed(match[1])));
  }

  /**
   * @param {string} body
   * @returns {string[]}
   */
  static #listed(body) {
    return body.split(',').map((item) => item.trim().split(/\s+as\s+/).at(-1)).filter(Boolean);
  }
}
