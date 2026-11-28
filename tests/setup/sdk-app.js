import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createSdkProject, runInProject } from './sdk-project.js';

export const pinnedCommit = 'a'.repeat(40);

export function createSdkApp(...names) {
  const project = createSdkProject();
  const sdk = (...args) => runInProject(project, 'bun', ['vendor/duvay/sdk/duvay-sdk.js', ...args]);
  const path = (...parts) => join(project.folder, ...parts);
  const read = (file) => readFileSync(path(file), 'utf8');
  const write = (file, text) => writeFileSync(path(file), text);
  const append = (file, text) => appendFileSync(path(file), text);
  const replace = (file, from, to) => write(file, read(file).replace(from, () => to));
  const data = () => JSON.parse(read('duvay.project.json'));
  const save = (value) => write('duvay.project.json', `${JSON.stringify(value, null, 2)}\n`);
  for (const name of names) sdk('new', name, '--prefix', 'acme', '--commit', pinnedCommit);
  return { ...project, sdk, path, read, write, append, replace, data, save };
}
