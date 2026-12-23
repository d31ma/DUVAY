import { join } from 'node:path';
import { repositoryRoot, runInProject } from './sdk-project.js';

export class RepositoryTypes {
  static compiler = join(repositoryRoot, 'website', 'node_modules', 'typescript', 'bin', 'tsc');
  static settings = 'tsconfig.check.json';

  /** @returns {{ code: number, output: string }} */
  static check() {
    const repository = { folder: repositoryRoot };
    return runInProject(repository, 'node', [RepositoryTypes.compiler, '-p', RepositoryTypes.settings, '--pretty', 'false']);
  }
}
