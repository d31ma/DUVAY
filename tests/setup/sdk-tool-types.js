import { join } from 'node:path';
import { repositoryRoot, runInProject } from './sdk-project.js';

export class SdkToolTypes {
  static compiler = join(repositoryRoot, 'website', 'node_modules', 'typescript', 'bin', 'tsc');

  /** @returns {{ code: number, output: string }} */
  static check() {
    const repository = { folder: repositoryRoot };
    return runInProject(repository, 'node', [SdkToolTypes.compiler, '-p', 'tsconfig.sdk.json', '--pretty', 'false']);
  }
}
