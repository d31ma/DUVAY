#!/usr/bin/env bun
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export class ReadmeSize {
  static root = join(import.meta.dir, '..');
  static tolerance = 0.02;
  static kibibyte = 1024;
  static figures = [
    { file: 'duvay.css', pattern: /~(\d+) KiB readable \// },
    { file: 'duvay.min.css', pattern: /~(\d+) KiB minified\)/ },
    { file: 'duvay-wc.min.js', pattern: /~(\d+) KiB minified\./ },
  ];

  /** @returns {string[]} */
  static problems() {
    const readme = readFileSync(join(ReadmeSize.root, 'README.md'), 'utf8');
    const sizes = JSON.parse(readFileSync(join(ReadmeSize.root, 'dist', 'sizes.json'), 'utf8'));
    return ReadmeSize.figures
      .map((figure) => ReadmeSize.#problem(figure, readme, sizes[figure.file]))
      .filter((problem) => problem !== '');
  }

  /**
   * @param {{ file: string, pattern: RegExp }} figure
   * @param {string} readme
   * @param {number} bytes
   * @returns {string}
   */
  static #problem(figure, readme, bytes) {
    const stated = Number(readme.match(figure.pattern)?.[1]);
    const built = bytes / ReadmeSize.kibibyte;
    const close = Math.abs(stated - built) <= built * ReadmeSize.tolerance;
    return close ? '' : `${figure.file}: README says ${stated} KiB, the build is ${built.toFixed(0)} KiB`;
  }
}

if (import.meta.main) {
  const problems = ReadmeSize.problems();
  console.log(problems.join('\n') || 'README sizes match the build.');
  process.exitCode = problems.length ? 1 : 0;
}
