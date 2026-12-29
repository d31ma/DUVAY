import { readFile } from 'node:fs/promises';

export class FileCache {
  #bodies = new Map();

  read(path) {
    if (!this.#bodies.has(path)) this.#bodies.set(path, this.#load(path));
    return this.#bodies.get(path);
  }

  #load(path) {
    return readFile(path).catch((error) => {
      this.#bodies.delete(path);
      throw error;
    });
  }
}
