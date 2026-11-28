import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { Problem } from '../problem.js';
import { ProjectFile } from '../project-file.js';

export class TestsCheck {
  /** @type {string} */
  static letter = 'h';
  /** @type {string} */
  static title = 'component tests';

  /** @type {Record<string, any>} */
  context;

  /** @param {Record<string, any>} context */
  constructor(context) {
    this.context = context;
  }

  /** @returns {Problem[]} */
  run() {
    return this.context.project.entries().length === 0 ? [] : this.#withRunner();
  }

  /** @returns {Problem[]} */
  #withRunner() {
    const runner = this.#find();
    return runner ? this.#execute(runner) : [new Problem('Playwright and axe-core are not installed in the project. Run: bun add -d @playwright/test axe-core && bunx playwright install chromium')];
  }

  /** @returns {string} */
  #find() {
    try {
      const find = createRequire(this.context.duvay.testingPath);
      find.resolve('axe-core/axe.min.js');
      return join(dirname(find.resolve('@playwright/test/package.json')), 'cli.js');
    } catch {
      return '';
    }
  }

  /**
   * @param {string} runner
   * @returns {Problem[]}
   */
  #execute(runner) {
    const config = join(this.context.duvay.root, 'sdk', 'testing', 'playwright.config.js');
    const environment = { ...process.env, [ProjectFile.locationVariable]: this.context.project.folder };
    const result = spawnSync(TestsCheck.#node(), [runner, 'test', '-c', config], { cwd: this.context.project.folder, env: environment, encoding: 'utf8' });
    this.context.print(`${result.stdout || ''}${result.stderr || ''}`.trim());
    return Problem.when(result.status !== 0, 'The component tests failed (output above).');
  }

  /** @returns {string} */
  static #node() {
    return Bun.which('node') || process.execPath;
  }
}
