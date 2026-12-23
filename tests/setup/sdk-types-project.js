import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createSdkProject, repositoryRoot, runInProject } from './sdk-project.js';
import { SdkSurface } from './sdk-surface.js';

export class SdkTypesProject {
  static commit = 'a'.repeat(40);
  static fixtures = join(repositoryRoot, 'tests', 'fixtures', 'sdk-types');
  static guide = join(repositoryRoot, 'sdk', 'AGENTS.md');
  static copyTest = join(repositoryRoot, 'sdk', 'template', 'copy.test.js.tmpl');
  static example = /```js\n([\s\S]*?)```/g;

  /** @returns {{ folder: string, remove: () => void }} */
  static create() {
    const project = createSdkProject();
    const newComponent = ['vendor/duvay/sdk/duvay-sdk.js', 'new', 'notice', '--prefix', 'acme', '--commit', SdkTypesProject.commit];
    runInProject(project, 'bun', newComponent);
    cpSync(SdkTypesProject.fixtures, project.folder, { recursive: true });
    SdkTypesProject.#writeAll(project.folder);
    return project;
  }

  /** @param {{ folder: string }} project @returns {{ code: number, output: string }} */
  static check(project) {
    const compiler = join(project.folder, 'node_modules', 'typescript', 'bin', 'tsc');
    return runInProject(project, 'node', [compiler, '-p', 'tsconfig.json', '--pretty', 'false']);
  }

  /** @param {string} folder @returns {void} */
  static #writeAll(folder) {
    SdkTypesProject.#examples().forEach((code, index) => SdkTypesProject.#write(folder, `ui/guide-${index}/guide.js`, code));
    SdkTypesProject.#write(folder, 'ui/w-empty/w-empty.test.js', SdkTypesProject.#copiedTest());
    SdkTypesProject.#write(folder, 'ui/surface/surface.js', SdkSurface.source());
  }

  /** @returns {string[]} */
  static #examples() {
    return [...readFileSync(SdkTypesProject.guide, 'utf8').matchAll(SdkTypesProject.example)].map((match) => match[1]);
  }

  /** @returns {string} */
  static #copiedTest() {
    return readFileSync(SdkTypesProject.copyTest, 'utf8')
      .replaceAll('__TAG__', 'w-empty')
      .replaceAll('__TESTING__', '../../vendor/duvay/sdk/testing.js');
  }

  /** @param {string} folder @param {string} file @param {string} text @returns {void} */
  static #write(folder, file, text) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    writeFileSync(join(folder, file), text);
  }
}
