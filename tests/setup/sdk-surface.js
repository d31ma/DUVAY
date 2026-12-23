import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RuntimeExports } from '../../sdk/tool/runtime-exports.js';
import { repositoryRoot } from './sdk-project.js';

export class SdkSurface {
  static entries = ['runtime', 'transition', 'testing'];
  static declared = /^export (?:async )?(?:const|function|class) (\w+)/gm;
  static sources = join(repositoryRoot, 'src', 'components');

  /** @returns {string} */
  static source() {
    const imports = SdkSurface.entries.map((entry) => `import * as ${entry} from '../../vendor/duvay/sdk/${entry}.js';`);
    const names = SdkSurface.entries.flatMap((entry) => SdkSurface.#exported(entry).map((name) => `${entry}.${name};`));
    return [...imports, ...names, SdkSurface.#members('WElement', 'runtime', SdkSurface.#usedMembers()),
      SdkSurface.#members('WTransition', 'transition', SdkSurface.#publicMembers('WTransition'))].join('\n');
  }

  /** @param {string} entry @returns {string[]} */
  static #exported(entry) {
    const file = join(repositoryRoot, 'sdk', `${entry}.js`);
    const declared = [...readFileSync(file, 'utf8').matchAll(SdkSurface.declared)].map((match) => match[1]);
    return [...RuntimeExports.byName([file]).keys(), ...declared];
  }

  /** @param {string} base @param {string} entry @param {string[]} names @returns {string} */
  static #members(base, entry, names) {
    const uses = names.map((name) => `this.${name};`).join(' ');
    return `export class Acme${base} extends ${entry}.${base} { uses() { ${uses} } }`;
  }

  /** @returns {string[]} */
  static #usedMembers() {
    const code = readdirSync(SdkSurface.sources)
      .filter((file) => file.endsWith('.js') && file !== 'base.js')
      .map((file) => readFileSync(join(SdkSurface.sources, file), 'utf8'))
      .join('\n');
    return SdkSurface.#prototypeNames('WElement').filter((name) => new RegExp(`this\\.${name}\\b`).test(code));
  }

  /** @param {string} className @returns {string[]} */
  static #publicMembers(className) {
    return SdkSurface.#prototypeNames(className).filter((name) => !name.startsWith('_') && name !== 'constructor');
  }

  /** @param {string} className @returns {string[]} */
  static #prototypeNames(className) {
    const files = ['base.js', 'base-transition.js'].map((file) => JSON.stringify(join(SdkSurface.sources, file)));
    const script = `globalThis.window = globalThis; globalThis.HTMLElement = class {};
      for (const file of [${files.join(', ')}]) await import(file);
      console.log(JSON.stringify(Object.getOwnPropertyNames(globalThis.${className}.prototype)));`;
    return JSON.parse(spawnSync(process.execPath, ['-e', script], { encoding: 'utf8' }).stdout);
  }
}
